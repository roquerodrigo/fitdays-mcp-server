import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { WeightRecord } from 'fitdays-api';

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import type { FitDaysSession } from './fitdays.js';

import { summarizeDevice } from './summaries/device-summary.js';
import { summarizeUser } from './summaries/user-summary.js';
import { summarizeWeight } from './summaries/weight-summary.js';

const json = (value: unknown): CallToolResult => ({
  content: [
    {
      text: JSON.stringify(value, null, 2),
      type: 'text' as const,
    },
  ],
});

const joinDescriptionLines = (lines: readonly string[]): string => lines.join('\n');

const cacheDescriptionLine =
  'Data is fetched lazily when no valid cache exists and stored in a global cache shared by all tools for 5 minutes; subsequent queries use that cached snapshot until it expires. Use `refresh_sync` if you are within the 5-minute cache window and fresher data is required.';

const weightDescriptionLines = [
  'Each measurement contains `record_id`, `account_user_id` (the profile measured), `device_id`, `measured_at` (ISO 8601 timestamp), `measured_time` (Unix-seconds timestamp), `weight_kg`, `weight_lb`, and `body_composition`.',
  '`body_composition` is `null` for weight-only measurements. Otherwise it contains `bmi`, `body_fat_pct`, `fat_mass_kg`, `lean_body_mass_kg`, `muscle_pct`, `muscle_mass_kg`, `skeletal_muscle_pct`, `skeletal_muscle_mass_kg`, `body_water_pct`, `body_water_kg`, `protein_pct`, `protein_mass_kg`, `subcutaneous_fat_pct`, `subcutaneous_fat_mass_kg`, `visceral_fat_index`, `bone_mass_kg`, `bmr_kcal` (basal metabolic rate), `body_age`, `body_score` (FitDays score out of 100), `body_type` (FitDays classification such as `Balanced` or `Obese`), and `obesity_degree_pct` (weight as a percentage of the FitDays standard weight).',
  'FitDays values are estimates from a bioimpedance scale; treat them as informational rather than authoritative.',
] as const;

const registerListUsers = (server: McpServer, session: FitDaysSession): void => {
  server.registerTool(
    'list_users',
    {
      description: joinDescriptionLines([
        'List the profiles (people) registered under the FitDays account.',
        'Each profile has a unique and stable `account_user_id`, used by other tools to query data for that person. You may save it in memory for future queries.',
        'If a required `account_user_id` is not already known, call this tool first and use known user information to identify the correct profile; `is_active` marks the profile currently selected in the FitDays app.',
        'Returns a list where each entry contains `account_user_id`, `nickname`, `is_admin` (the account owner), `is_active`, and `height_cm` (latest recorded height, or `null`).',
      ]),
      inputSchema: {},
      title: 'List FitDays users',
    },
    async () => {
      const snapshot = await session.getSnapshot();

      return json(
        snapshot.users.map((user) =>
          summarizeUser(user, snapshot.account.activeAccountUserId, snapshot.heights),
        ),
      );
    },
  );
};

const registerListDevices = (server: McpServer, session: FitDaysSession): void => {
  server.registerTool(
    'list_devices',
    {
      description: joinDescriptionLines([
        'List the devices bound to the FitDays account.',
        'Returns `device_id` (FitDays device identifier, matching `device_id` on measurements), `name`, `model`, `mac` (MAC address), `firmware_ver` (firmware version, or `null`), and `bound_at` (ISO 8601 timestamp) for each device.',
      ]),
      inputSchema: {},
      title: 'List FitDays devices',
    },
    async () => {
      const snapshot = await session.getSnapshot();

      return json(snapshot.devices.map(summarizeDevice));
    },
  );
};

const registerGetWeightHistory = (server: McpServer, session: FitDaysSession): void => {
  server.registerTool(
    'get_weight_history',
    {
      description: joinDescriptionLines([
        'Return body-composition / weight measurements, optionally filtered by profile (`account_user_id`) and time window.',
        cacheDescriptionLine,
        'Returns a list ordered newest first.',
        ...weightDescriptionLines,
      ]),
      inputSchema: {
        account_user_id: z
          .string()
          .optional()
          .describe(
            'Profile id resolved by `list_users`. Omit to return records for all profiles.',
          ),
        limit: z
          .number()
          .int()
          .positive()
          .max(1000)
          .optional()
          .describe('Maximum number of records (newest first). Default: 100.'),
        since: z
          .number()
          .int()
          .nonnegative()
          .optional()
          .describe('Only include records measured at or after this unix-seconds timestamp.'),
        until: z
          .number()
          .int()
          .nonnegative()
          .optional()
          .describe('Only include records measured at or before this unix-seconds timestamp.'),
      },
      title: 'Weight history',
    },
    async ({ account_user_id, limit, since, until }) => {
      const snapshot = await session.getSnapshot();
      const records = snapshot.weights
        .filter(
          (record) => account_user_id === undefined || record.accountUserId === account_user_id,
        )
        .filter((record) => since === undefined || record.dataAt >= since)
        .filter((record) => until === undefined || record.dataAt <= until)
        .toSorted((a, b) => b.dataAt - a.dataAt)
        .slice(0, limit ?? 100)
        .map(summarizeWeight);

      return json(records);
    },
  );
};

const registerGetLatestWeight = (server: McpServer, session: FitDaysSession): void => {
  server.registerTool(
    'get_latest_weight',
    {
      description: joinDescriptionLines([
        'Return the most recent body-composition / weight measurement in the current global cache, optionally for a single profile (`account_user_id`).',
        cacheDescriptionLine,
        'Returns exactly one measurement, or `null` if no matching measurement exists.',
        ...weightDescriptionLines,
      ]),
      inputSchema: {
        account_user_id: z
          .string()
          .optional()
          .describe(
            'Profile id resolved by `list_users`. Omit to return the latest record across all profiles.',
          ),
      },
      title: 'Latest weight',
    },
    async ({ account_user_id }) => {
      const snapshot = await session.getSnapshot();
      const latest = snapshot.weights
        .filter(
          (record) => account_user_id === undefined || record.accountUserId === account_user_id,
        )
        .reduce<null | WeightRecord>(
          (acc, record) => (acc === null || record.dataAt > acc.dataAt ? record : acc),
          null,
        );

      return json(latest ? summarizeWeight(latest) : null);
    },
  );
};

const registerRefreshSync = (server: McpServer, session: FitDaysSession): void => {
  server.registerTool(
    'refresh_sync',
    {
      description: joinDescriptionLines([
        'Force-refresh the global FitDays cache shared by all tools.',
        'FitDays data is loaded lazily: the first tool call that needs account data fetches a fresh snapshot and stores it in the global cache for 5 minutes. This includes measurement queries such as `get_latest_weight` and `get_weight_history`, as well as account-data queries such as `list_users` and `list_devices`.',
        'Subsequent tool calls within that 5-minute window reuse the same cached snapshot. Use this tool when fresher data is required before the cache expires, such as after a recent measurement, deletion, user change, or device change.',
        'A full resync transfers every measurement of the account; avoid unnecessary refreshes.',
        'Returns record counts for `devices`, `users`, `height_records`, and `weight_records`.',
      ]),
      inputSchema: {},
      title: 'Refresh sync cache',
    },
    async () => {
      const snapshot = await session.getSnapshot(true);

      return json({
        devices: snapshot.devices.length,
        height_records: snapshot.heights.length,
        users: snapshot.users.length,
        weight_records: snapshot.weights.length,
      });
    },
  );
};

export const buildServer = (session: FitDaysSession): McpServer => {
  const server = new McpServer(
    {
      name: 'fitdays-mcp-server',
      version: '1.0.0',
    },
    {
      instructions: joinDescriptionLines([
        'This MCP provides access to FitDays (沃莱 in Chinese) smart-scale data.',
        '',
        'Use this MCP when the user asks about body weight, body fat, fat mass, body composition, smart-scale measurements, or health data related to weight and body composition.',
        '',
        'It provides current and historical personal measurements, including body weight, BMI, body fat percentage, muscle percentage, body water, protein, bone mass, subcutaneous fat, visceral fat, basal metabolic rate, body age, and related body-composition measurements.',
      ]),
    },
  );

  registerListUsers(server, session);
  registerListDevices(server, session);
  registerGetWeightHistory(server, session);
  registerGetLatestWeight(server, session);
  registerRefreshSync(server, session);

  return server;
};

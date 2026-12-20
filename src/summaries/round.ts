/** The server sends float noise such as `91.19999`; two decimals are plenty for body metrics. */
export const round = (value: number): number => Math.round(value * 100) / 100;

export const PI_NETWORK = (process.env.NEXT_PUBLIC_PI_NETWORK ?? "testnet") as "testnet" | "mainnet";
export const PI_SANDBOX = process.env.NEXT_PUBLIC_PI_SANDBOX === "true";

export const HORIZON_URL = PI_NETWORK === "mainnet" ? "https://api.mainnet.minepi.com" : "https://api.testnet.minepi.com";
export const EXPLORER_URL =
  PI_NETWORK === "mainnet" ? "https://blockexplorer.minepi.com/mainnet" : "https://blockexplorer.minepi.com/testnet";

export const CIRCLE_FEE = Number(process.env.NEXT_PUBLIC_CIRCLE_FEE ?? "0.1");
export const PI_LABEL = PI_NETWORK === "mainnet" ? "Pi" : "Test-Pi";

export const explorerTx = (txid: string) => `${EXPLORER_URL}/tx/${txid}`;
export const explorerAccount = (address: string) => `${EXPLORER_URL}/account/${address}`;

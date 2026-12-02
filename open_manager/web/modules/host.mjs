const said = globalThis.__OPENNODES__;

export const hostProduct = typeof said?.product === "string" ? said.product : "";

export const inOpenNodes = hostProduct !== "";

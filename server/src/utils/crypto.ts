import crypto from "crypto";

export const generateApiKey = (length: number): string => {
    return `sk_${crypto.randomBytes(length).toString("hex")}`;
};

export const hashApiKey = (apiKey: string): string => {
    return crypto.createHash("sha256").update(apiKey).digest("hex");
};
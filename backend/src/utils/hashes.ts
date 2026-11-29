import { createHmac } from "crypto";

export function generateHmacToken(data: string) {
  return createHmac("sha256", process.env.QR_SECRET!)
	.update(data)
	.digest("hex");
}

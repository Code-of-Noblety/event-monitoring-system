import QRCode from "qrcode";
import { createHmac } from "crypto";

export function generateHmacToken(data: string) {
  return createHmac("sha256", process.env.QR_SECRET_KEY!)
	.update(data)
	.digest("hex");
}

export async function generateQRCode(data: string) {
  return QRCode.toBuffer(data, {
    type: "png",
    width: 300,
    margin: 2,  
    errorCorrectionLevel: "H",
  });
}
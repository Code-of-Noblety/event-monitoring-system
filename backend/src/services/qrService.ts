import QRCode from "qrcode";

export async function generateQRCode(data: string) {
  return QRCode.toBuffer(data, {
    type: "png",
    width: 500,
    margin: 2,
    errorCorrectionLevel: "H",
  });
}
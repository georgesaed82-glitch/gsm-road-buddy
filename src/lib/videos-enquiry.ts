/** WhatsApp draft for visitors enquiring from the Videos page. The visitor sends it themselves. */
export function videosWhatsAppHref(phoneIntl: string): string {
  const text = [
    "Hi George, I watched GSM Driving School's driving videos and I'd like to ask about lessons.",
    "My postcode: ",
    "Automatic, manual or refresher: ",
    "My driving experience so far: ",
    "My availability: ",
  ].join("\n");
  return `https://wa.me/${phoneIntl}?text=${encodeURIComponent(text)}`;
}

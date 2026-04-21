import * as Linking from 'expo-linking';

/**
 * Build a WhatsApp deep link with a pre-filled message.
 *
 * @param phoneNumber - Phone number (any format, non-numeric chars are stripped)
 * @param message - Pre-filled message text (optional)
 * @returns wa.me URL string
 */
export function buildWhatsAppLink(
  phoneNumber: string,
  message: string = "Hi! Let's coordinate our Rival match.",
): string {
  const cleaned = phoneNumber.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleaned}?text=${encodedMessage}`;
}

/**
 * Open WhatsApp with the given phone number and pre-filled message.
 */
export async function openWhatsApp(
  phoneNumber: string,
  message?: string,
): Promise<void> {
  const url = buildWhatsAppLink(phoneNumber, message);
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
}

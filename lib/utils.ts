export const RESTRICTED_KEYWORDS = [
  'alcohol', 'liquor', 'beer', 'whisky', 'rum', 'wine', 'sharab',
  'cigarette', 'tobacco', 'gutkha', 'khaini', 'zarda', 'bidi'
];

export const ALLOWED_PIN_CODE = '822116';

export function isRestrictedContent(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  return RESTRICTED_KEYWORDS.some(keyword => lower.includes(keyword));
}

export function validateIndianMobile(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim());
}

export function validatePinCode(pin: string): boolean {
  return pin.trim() === ALLOWED_PIN_CODE;
}

// Client-side image compression function (Converts image to WebP under target KB)
export async function compressImage(file: File, maxSizeKB = 60): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Max resolution threshold
        const MAX_WIDTH = 1000;
        const MAX_HEIGHT = 1000;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(event.target?.result as string);

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/webp', quality);

        // Reduce quality iteratively if needed
        while (dataUrl.length / 1024 > maxSizeKB && quality > 0.1) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }

        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

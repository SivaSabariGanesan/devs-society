// Utility to dynamically load the Cashfree v4 SDK only once
// Usage: await loadCashfreeSDK();

const CASHFREE_SDK_URL = 'https://assets.cashfree.com/cashfree-sdk/v4/cashfree.js';

export function loadCashfreeSDK(): Promise<typeof window.cashfree> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Not running in a browser environment.'));
      return;
    }
    if ((window as any).cashfree) {
      console.log('[Cashfree SDK] Already loaded.');
      resolve((window as any).cashfree);
      return;
    }
    // Check if script is already present
    const existing = document.querySelector(`script[src="${CASHFREE_SDK_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => {
        if ((window as any).cashfree) {
          console.log('[Cashfree SDK] Loaded via existing script.');
          resolve((window as any).cashfree);
        } else {
          reject(new Error('Cashfree SDK script loaded but window.cashfree not set.'));
        }
      });
      existing.addEventListener('error', () => {
        reject(new Error('Failed to load Cashfree SDK (existing script).'));
      });
      return;
    }
    // Create script
    const script = document.createElement('script');
    script.src = CASHFREE_SDK_URL;
    script.async = true;
    script.onload = () => {
      if ((window as any).cashfree) {
        console.log('[Cashfree SDK] Loaded successfully.');
        resolve((window as any).cashfree);
      } else {
        reject(new Error('Cashfree SDK script loaded but window.cashfree not set.'));
      }
    };
    script.onerror = () => {
      reject(new Error('Failed to load Cashfree SDK.'));
    };
    document.body.appendChild(script);
  });
}

// TypeScript global declaration for window.cashfree
// (Cashfree v4 SDK attaches itself as window.cashfree)
declare global {
  interface Window {
    cashfree?: any;
  }
} 
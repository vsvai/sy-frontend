// src/utils/dateUtils.ts
export function formatDate(dateStr: string, locale = 'en-US', options = {}) {
    const date = new Date(dateStr);
  
    // Define default formatting options
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    };
  
    // Merge default options with user-provided options
    const mergedOptions = { ...defaultOptions, ...options };
  
    // Format the date
    return date.toLocaleDateString(locale, mergedOptions);
  }
  
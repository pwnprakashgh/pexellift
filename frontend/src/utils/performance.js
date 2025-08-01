// Performance monitoring utilities
export const measurePerformance = (name, fn) => {
  return async (...args) => {
    const start = performance.now();
    try {
      const result = await fn(...args);
      const duration = performance.now() - start;
      
      // Log performance metrics
      console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
      
      // Send to analytics if available
      if (window.gtag) {
        window.gtag('event', 'timing_complete', {
          name: name,
          value: Math.round(duration)
        });
      }
      
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(`[Performance] ${name} failed after ${duration.toFixed(2)}ms:`, error);
      throw error;
    }
  };
};

// Core Web Vitals monitoring
export const initPerformanceMonitoring = () => {
  // Monitor Largest Contentful Paint (LCP)
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            console.log(`[LCP] ${entry.startTime.toFixed(2)}ms`);
            
            if (window.gtag) {
              window.gtag('event', 'web_vital', {
                name: 'LCP',
                value: Math.round(entry.startTime),
                event_category: 'Web Vitals'
              });
            }
          }
        }
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }
  }

  // Monitor First Input Delay (FID)
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'first-input') {
            const fid = entry.processingStart - entry.startTime;
            console.log(`[FID] ${fid.toFixed(2)}ms`);
            
            if (window.gtag) {
              window.gtag('event', 'web_vital', {
                name: 'FID',
                value: Math.round(fid),
                event_category: 'Web Vitals'
              });
            }
          }
        }
      });
      
      observer.observe({ entryTypes: ['first-input'] });
    } catch (error) {
      console.warn('First Input Delay monitoring not supported:', error);
    }
  }

  // Monitor Cumulative Layout Shift (CLS)
  if ('PerformanceObserver' in window) {
    try {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        
        console.log(`[CLS] ${clsValue.toFixed(4)}`);
        
        if (window.gtag) {
          window.gtag('event', 'web_vital', {
            name: 'CLS',
            value: Math.round(clsValue * 1000),
            event_category: 'Web Vitals'
          });
        }
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });
    } catch (error) {
      console.warn('Cumulative Layout Shift monitoring not supported:', error);
    }
  }
};

// Image loading performance
export const trackImageLoad = (src, startTime) => {
  const loadTime = performance.now() - startTime;
  console.log(`[Image Load] ${src}: ${loadTime.toFixed(2)}ms`);
  
  if (window.gtag) {
    window.gtag('event', 'timing_complete', {
      name: 'image_load',
      value: Math.round(loadTime)
    });
  }
};

// API call performance tracking
export const trackApiCall = (endpoint, duration, success = true) => {
  console.log(`[API] ${endpoint}: ${duration.toFixed(2)}ms ${success ? '✓' : '✗'}`);
  
  if (window.gtag) {
    window.gtag('event', 'timing_complete', {
      name: 'api_call',
      value: Math.round(duration),
      custom_parameter_1: endpoint,
      custom_parameter_2: success ? 'success' : 'error'
    });
  }
};
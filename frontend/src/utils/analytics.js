import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const trackActivity = async (activityType, activityData = {}, sessionDuration = null) => {
  try {
    await axios.post(`${API}/analytics/track`, {
      activity_type: activityType,
      activity_data: activityData,
      session_duration: sessionDuration
    });
  } catch (error) {
    // Silently fail - don't interrupt user experience
    console.error('Analytics tracking error:', error);
  }
};

// Track page views
export const trackPageView = (pageName) => {
  trackActivity('page_view', { page: pageName });
};

// Track product views
export const trackProductView = (product) => {
  trackActivity('product_view', {
    product_id: product.id,
    product_name: product.name,
    price_cents: product.price_cents
  });
};

// Track product purchases
export const trackProductPurchase = (order) => {
  trackActivity('product_purchase', {
    order_id: order.id,
    total_cents: order.total_cents,
    items_count: order.items?.length || 0
  });
};

// Track routine views
export const trackRoutineView = (routine) => {
  trackActivity('routine_view', {
    routine_id: routine.id,
    routine_title: routine.title,
    category: routine.category
  });
};

// Track session duration
export const trackSessionDuration = (activityType, activityData, durationSeconds) => {
  trackActivity(activityType, activityData, durationSeconds);
};

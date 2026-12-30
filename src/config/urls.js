// ----------------- 🔐 Auth API Routes -----------------
export const registerUserUrl = '/auth/register'
export const loginUrl = '/auth/login'
export const checkAuthStateUrl = '/auth/checkAuthState'
export const logoutUrl = '/auth/logout'
export const forgotPasswordUrl = '/auth/forgot-password'
export const resetPasswordUrl = '/auth/reset-password'
export const changePasswordUrl = '/auth/change-password'
export const refreshTokenUrl = '/auth/refresh-token'

// ----------------- 👤 User Profile API Routes -----------------
export const getProfileUrl = '/user/profile'
export const updateProfileUrl = '/user/profile'

// ----------------- 🎡 Event API Routes -----------------
export const createEventUrl = '/event/create'
export const fetchEventsUrl = '/event'
export const fetchEventUrl = (eventId) => `/event/${eventId}`
export const updateEventUrl = (eventId) => `/event/${eventId}`
export const deleteEventUrl = (eventId) => `/event/${eventId}`

// ----------------- 💻 Event API Routes -----------------
export const createWebsiteUrl = '/website/create'
export const getWebsiteUrl = (websiteId) => `/website/${websiteId}/private`
export const saveWebsiteUrl = (websiteId) => `/website/${websiteId}/save`
export const getSectionUrl = (websiteId, sectionId) => `/website/${websiteId}/section/${sectionId}`
export const updateSectionUrl = (websiteId, sectionId) => `/website/${websiteId}/section/${sectionId}`
export const deleteWebsiteUrl = (websiteId) => `/website/${websiteId}/delete`
export const getPublicWebsiteUrl = (subdomain) => `/website/${subdomain}/public`
export const publishWebsiteUrl = (websiteId) => `/website/${websiteId}/publish`
export const unpublishWebsiteUrl = (websiteId) => `/website/${websiteId}/unpublish`
export const getPublishedWebsitesUrl = '/website/published/'
export const sendEmailUrl = '/website/sendEmail'
export const getSubmissionsUrl = '/website/submissions'

// ----------------- 📋 Temmplate API Routes -----------------
export const addTemplateUrl = '/template/add'
export const getAllTemplatesUrl = '/template/all'
export const getTemplateUrl = (templateId) => `/template/${templateId}`

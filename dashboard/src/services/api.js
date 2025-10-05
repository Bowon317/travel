// Update a search log
export const updateSearchLog = async (log_id, log) => {
	try {
		const response = await fetch(`${BASE_URL}/search-logs/${log_id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(log)
		});
		if (!response.ok) {
			throw new Error(`Failed to update search log: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - updateSearchLog:', error);
		throw error;
	}
};

// Delete a search log
export const deleteSearchLog = async (log_id) => {
	try {
		const response = await fetch(`${BASE_URL}/search-logs/${log_id}`, {
			method: 'DELETE'
		});
		if (!response.ok) {
			throw new Error(`Failed to delete search log: ${response.statusText}`);
		}
		return true;
	} catch (error) {
		console.error('API Error - deleteSearchLog:', error);
		throw error;
	}
};
// Update a user
export const updateUser = async (user_id, user) => {
	try {
		const response = await fetch(`${BASE_URL}/users/${user_id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(user)
		});
		if (!response.ok) {
			throw new Error(`Failed to update user: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - updateUser:', error);
		throw error;
	}
};

// Delete a user
export const deleteUser = async (user_id) => {
	try {
		const response = await fetch(`${BASE_URL}/users/${user_id}`, {
			method: 'DELETE'
		});
		if (!response.ok) {
			throw new Error(`Failed to delete user: ${response.statusText}`);
		}
		return true;
	} catch (error) {
		console.error('API Error - deleteUser:', error);
		throw error;
	}
};
// Update an admin event
export const updateAdminEvent = async (event_id, event) => {
	try {
		const response = await fetch(`${BASE_URL}/events/${event_id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(event)
		});
		if (!response.ok) {
			throw new Error(`Failed to update event: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - updateAdminEvent:', error);
		throw error;
	}
};

// Delete an admin event
export const deleteAdminEvent = async (event_id) => {
	try {
		const response = await fetch(`${BASE_URL}/events/${event_id}`, {
			method: 'DELETE'
		});
		if (!response.ok) {
			throw new Error(`Failed to delete event: ${response.statusText}`);
		}
		return true;
	} catch (error) {
		console.error('API Error - deleteAdminEvent:', error);
		throw error;
	}
};

// Delete a review
export const deleteReview = async (review_id) => {
	try {
		const response = await fetch(`${BASE_URL}/reviews/${review_id}`, {
			method: 'DELETE'
		});
		if (!response.ok) {
			throw new Error(`Failed to delete review: ${response.statusText}`);
		}
		return true;
	} catch (error) {
		console.error('API Error - deleteReview:', error);
		throw error;
	}
};

// API base URL for backend
const BASE_URL = 'http://localhost:4000/api';

// Get all users
export const getUsers = async () => {
	try {
		const response = await fetch(`${BASE_URL}/users`);
		if (!response.ok) {
			throw new Error(`Failed to fetch users: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - getUsers:', error);
		return [];
	}
};

// Get all reviews
export const getReviews = async () => {
	try {
		const response = await fetch(`${BASE_URL}/reviews`);
		if (!response.ok) {
			throw new Error(`Failed to fetch reviews: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - getReviews:', error);
		return [];
	}
};

// Get all search logs
export const getSearchLogs = async () => {
	try {
		const response = await fetch(`${BASE_URL}/search-logs`);
		if (!response.ok) {
			throw new Error(`Failed to fetch search logs: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - getSearchLogs:', error);
		return [];
	}
};

// Get all admin events
export const getAdminEvents = async () => {
	try {
		const response = await fetch(`${BASE_URL}/events`);
		if (!response.ok) {
			throw new Error(`Failed to fetch events: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - getAdminEvents:', error);
		return [];
	}
};

// Create a new admin event
export const createAdminEvent = async (event) => {
	try {
		const response = await fetch(`${BASE_URL}/events`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(event)
		});
		if (!response.ok) {
			throw new Error(`Failed to create event: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - createAdminEvent:', error);
		throw error;
	}
};

// Get dashboard stats
export const getStats = async () => {
	try {
		const response = await fetch(`${BASE_URL}/stats`);
		if (!response.ok) {
			throw new Error(`Failed to fetch stats: ${response.statusText}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API Error - getStats:', error);
		return { totalUsers: 0, totalReviews: 0, totalEvents: 0 };
	}
};

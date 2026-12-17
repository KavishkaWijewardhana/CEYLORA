/**
 * Sends a standardized JSON response envelope across all API endpoints.
 */
class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null, pagination = undefined }) {
    const payload = {
      success: true,
      message,
      data,
    };

    if (pagination) {
      payload.pagination = pagination;
    }

    return res.status(statusCode).json(payload);
  }
}

export default ApiResponse;

class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    // Automatically set success to true for 2xx status codes
    this.success = statusCode >= 200 && statusCode < 300;
  }
}

export default ApiResponse;

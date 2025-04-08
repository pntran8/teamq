"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var http_errors_1 = __importDefault(require("http-errors"));
var express_1 = __importDefault(require("express"));
var cookie_parser_1 = __importDefault(require("cookie-parser"));
var morgan_1 = __importDefault(require("morgan"));
var HealthCheck_ts_1 = __importDefault(require("./routes/HealthCheck.ts"));
var Score_ts_1 = __importDefault(require("./routes/Score.ts"));
var Employee_ts_1 = __importDefault(require("./routes/Employee.ts"));
var Assigned_ts_1 = __importDefault(require("./routes/Assigned.ts"));
var MedicalServiceRequest_ts_1 = __importDefault(require("./routes/MedicalServiceRequest.ts"));
var InterpreterRequest_ts_1 = __importDefault(require("./routes/InterpreterRequest.ts"));
var ServiceRequest_ts_1 = __importDefault(require("./routes/ServiceRequest.ts"));
var constants_1 = require("common/src/constants");
var app = (0, express_1.default)(); // Setup the backend
// Setup generic middlewear
app.use((0, morgan_1.default)('dev', {
    stream: {
        // This is a "hack" that gets the output to appear in the remote debugger :)
        write: function (msg) { return console.info(msg); },
    },
})); // This records all HTTP requests
app.use(express_1.default.json()); // This processes requests as JSON
app.use(express_1.default.urlencoded({ extended: false })); // URL parser
app.use((0, cookie_parser_1.default)()); // Cookie parser
// Setup routers. ALL ROUTERS MUST use /api as a start point, or they
// won't be reached by the default proxy and prod setup
app.use(constants_1.API_ROUTES.HEALTHCHECK, HealthCheck_ts_1.default);
app.use(constants_1.API_ROUTES.SCORE, Score_ts_1.default);
app.use(constants_1.API_ROUTES.EMPLOYEE, Employee_ts_1.default);
app.use(constants_1.API_ROUTES.REQUESTS, MedicalServiceRequest_ts_1.default);
app.use(constants_1.API_ROUTES.ASSIGNED, Assigned_ts_1.default);
app.use(constants_1.API_ROUTES.INTERPRETER, InterpreterRequest_ts_1.default);
app.use(constants_1.API_ROUTES.SERVICEREQUEST, ServiceRequest_ts_1.default);
/**
 * Catch all 404 errors, and forward them to the error handler
 */
app.use(function (req, res, next) {
    // Have the next (generic error handler) process a 404 error
    next((0, http_errors_1.default)(404));
});
/**
 * Generic error handler
 */
app.use(function (err, req, res) {
    // Provide the error message
    res.statusMessage = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};
    // Reply with the error
    res.status(err.status || 500);
});
// Export the backend, so that www.ts can start it
exports.default = app;

var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
//Run this file with yarn workspace database seed. NOT THE RUN BUTTON
//This code seeds 5 employees and 10 service requests
import { PrismaClient } from '../.prisma/client';
var prisma = new PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var john, aman, scott, david, wyatt;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, prisma.employee.create({
                        data: {
                            name: 'John Hall',
                            dept: 'Clinical Lab',
                            medicalServiceRequest: {
                                create: [
                                    {
                                        device: 'EKG machine',
                                        room: 110,
                                        date: new Date('2024-08-20 12:30:40'),
                                        reason: 'New requirement for dept',
                                        quantity: 1,
                                        email: 'John@gmail.com'
                                    },
                                    {
                                        device: 'Endoscope',
                                        room: 110,
                                        date: new Date('2024-09-14 01:15:35'),
                                        reason: 'Need backups',
                                        quantity: 3,
                                        email: 'John@gmail.com'
                                    },
                                ],
                            },
                            interpreterRequest: {
                                create: [
                                    {
                                        email: 'John@gmail.com',
                                        language: 'Spanish',
                                        room: 11,
                                        date: new Date('2024-08-20 12:30:40'),
                                    },
                                ],
                            }
                        }
                    })];
                case 1:
                    john = _a.sent();
                    return [4 /*yield*/, prisma.employee.create({
                            data: {
                                name: 'Aman Smith',
                                dept: 'Radiology',
                                medicalServiceRequest: {
                                    create: [
                                        {
                                            device: 'MRI',
                                            room: 11,
                                            date: new Date('2025-03-04 04:24:01'),
                                            reason: 'New wing opening',
                                            quantity: 12,
                                            email: 'Aman@gmail.com'
                                        },
                                        {
                                            device: 'X-ray machine',
                                            room: 11,
                                            date: new Date('2025-01-27 06:56:10'),
                                            reason: 'One missing',
                                            quantity: 1,
                                            email: 'Aman@gmail.com'
                                        },
                                    ],
                                },
                                interpreterRequest: {
                                    create: [
                                        {
                                            email: 'Aman@gmail.com',
                                            language: 'Spanish',
                                            room: 11,
                                            date: new Date('2024-08-20 12:30:40'),
                                        },
                                    ],
                                }
                            },
                        })];
                case 2:
                    aman = _a.sent();
                    return [4 /*yield*/, prisma.employee.create({
                            data: {
                                name: 'Scott Lopez',
                                dept: 'X-Ray',
                                medicalServiceRequest: {
                                    create: [
                                        {
                                            device: 'Lead Apron',
                                            room: 11,
                                            date: new Date('2024-11-03 09:14:20'),
                                            reason: '5 recently broken',
                                            quantity: 5,
                                            email: 'Scott@gmail.com'
                                        },
                                        {
                                            device: 'Medical Gown',
                                            room: 11,
                                            date: new Date('2024-12-31 02:12:05'),
                                            reason: 'Running low',
                                            quantity: 10,
                                            email: 'Scott@gmail.com'
                                        },
                                    ],
                                },
                                interpreterRequest: {
                                    create: [
                                        {
                                            email: 'Scott@gmail.com',
                                            language: 'Portuguese',
                                            room: 11,
                                            date: new Date('2024-08-20 12:30:40'),
                                        },
                                    ],
                                }
                            },
                        })];
                case 3:
                    scott = _a.sent();
                    return [4 /*yield*/, prisma.employee.create({
                            data: {
                                name: 'David Miller',
                                dept: 'ICU',
                                medicalServiceRequest: {
                                    create: [
                                        {
                                            device: 'Medical Gown',
                                            room: 11,
                                            date: new Date('2025-02-10 12:36:40'),
                                            reason: 'Running low',
                                            quantity: 1,
                                            email: 'David@gmail.com'
                                        },
                                        {
                                            device: 'Defibrillator',
                                            room: 11,
                                            date: new Date('2024-06-01 08:46:14'),
                                            reason: 'Told by boss',
                                            quantity: 2,
                                            email: 'David@gmail.com'
                                        },
                                        {
                                            device: 'Ventilator',
                                            room: 11,
                                            date: new Date('2024-06-30 02:23:10'),
                                            reason: 'Urgently need more',
                                            quantity: 1,
                                            email: 'David@gmail.com'
                                        },
                                    ],
                                }
                            },
                        })];
                case 4:
                    david = _a.sent();
                    return [4 /*yield*/, prisma.employee.create({
                            data: {
                                name: 'Wyatt Johnson',
                                dept: 'Urology',
                                medicalServiceRequest: {
                                    create: [
                                        {
                                            device: 'Catheter',
                                            room: 11,
                                            date: new Date('2025-04-02 09:45:26'),
                                            reason: 'Many new patients',
                                            quantity: 4,
                                            email: 'Wyatt@gmail.com'
                                        },
                                    ],
                                },
                                interpreterRequest: {
                                    create: [
                                        {
                                            email: 'Wyatt@gmail.com',
                                            language: 'Mandarin',
                                            room: 11,
                                            date: new Date('2025-02-12 12:30:40'),
                                        },
                                        {
                                            email: 'Wyatt@gmail.com',
                                            language: 'Vietnamese',
                                            room: 11,
                                            date: new Date('2024-06-05 01:30:40'),
                                        },
                                    ],
                                }
                            },
                        })
                        //console.log({ john, aman, scott, david, wyatt }) //print seeded data
                    ];
                case 5:
                    wyatt = _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .then(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); })
    .catch(function (e) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                console.error(e);
                return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                process.exit(1);
                return [2 /*return*/];
        }
    });
}); });

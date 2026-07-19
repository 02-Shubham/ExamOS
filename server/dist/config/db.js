"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const firebase_1 = require("./firebase");
const firestore_1 = require("firebase-admin/firestore");
const db = (0, firestore_1.getFirestore)(firebase_1.firebaseApp);
exports.db = db;
exports.default = db;

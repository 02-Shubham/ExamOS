import { firebaseApp } from "./firebase";
import { getFirestore } from "firebase-admin/firestore";

const db = getFirestore(firebaseApp);

export { db };
export default db;

import bcrypt from "bcryptjs";

// Uso: npm run hash-password -- "<clave>"
// Imprime el hash bcrypt para DASHBOARD_PASSWORD_HASH del .env. La clave no se guarda en ningun lado.
const password = process.argv[2];
if (!password) {
    console.error('Uso: npm run hash-password -- "<clave>"');
    process.exit(1);
}

console.log(bcrypt.hashSync(password, 10));

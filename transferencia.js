const pool = require('./db');

async function realizarTransferencia(cuentaOrigenId, cuentaDestinoId, monto) {

    const client = await pool.connect();

    try {

        // 1. Iniciar transacción
        await client.query('BEGIN');

        // 2. Restar saldo de cuenta origen
        const queryRestar = `
            UPDATE cuentas
            SET saldo = saldo - $1
            WHERE id = $2
        `;

        await client.query(queryRestar, [monto, cuentaOrigenId]);

        // 3. Sumar saldo a cuenta destino
        const querySumar = `
            UPDATE cuentas
            SET saldo = saldo + $1
            WHERE id = $2
        `;

        await client.query(querySumar, [monto, cuentaDestinoId]);

        // 4. Confirmar transacción
        await client.query('COMMIT');

        console.log('✅ Transferencia realizada con éxito');

    } catch (error) {

        // 5. Revertir cambios si ocurre error
        await client.query('ROLLBACK');

        console.log('❌ Error en la transferencia. Se revirtieron los cambios.');
        console.error(error.message);

    } finally {

        // 6. Liberar cliente
        client.release();

    }

}

// Ejecución de prueba
async function ejecutarPruebas() {

    try {

        console.log("---- Transferencia exitosa ----");
        await realizarTransferencia(1, 2, 100);

        console.log("---- Transferencia con error (saldo insuficiente) ----");
        await realizarTransferencia(2, 1, 700);

    } catch (error) {
        console.error(error);
    } finally {
        pool.end();
    }

}

ejecutarPruebas();
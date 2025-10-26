import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "localhost",
    user: "eg",
    password: "eg12",
    database: "testdb",
});

export default {
    query: (sql, params = []) => pool.query(sql, params),
};

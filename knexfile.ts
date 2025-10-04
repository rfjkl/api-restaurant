export default{
    client: "sqlite3",
    connection: {
        filename: "./src/database/database.db",
    },
    useNullAsDefault: true,
    migrations:{
        extensions: "ts",
        directory: "./src/database/migrations"
    },
    pool: {
        afterCreate: (connection : any, done: any) =>{
            connection.run("PRAGMA foreign_keys = ON")
            done()
        }
    },
    seeds:{
        extensions: "ts",
        directory: "./src/database/seeds",
    }
}
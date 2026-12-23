export const objectEnumValues = {
    classes: {
        DbNull: class DbNull { },
        JsonNull: class JsonNull { },
        AnyNull: class AnyNull { },
    },
    instances: {
        DbNull: {},
        JsonNull: {},
        AnyNull: {},
    },
};

export const Extensions = {
    getExtensionContext: (e) => e,
    defineExtension: (e) => e,
};

export const makeStrictEnum = (e) => e;
export const getPrismaClient = (config) => {
    return class PrismaClient {
        constructor() { }
        $connect() { }
        $disconnect() { }
    };
};
export const defineDmmfProperty = () => { };

export const Public = {
    validator: () => (x) => x,
};

export const sqltag = () => { };
export const empty = {};
export const join = () => { };
export const raw = () => { };
export const Types = {};

// Funções adicionais do runtime
export const warnEnvConflicts = () => { };
export const warnOnce = () => { };
export const Debug = () => { };
export const debugDefault = () => { };
export const default_1 = {};
export const dmmf = {};

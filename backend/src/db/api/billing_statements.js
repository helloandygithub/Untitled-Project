
const db = require('../models');
const crypto = require('crypto');
const Utils = require('../utils');

const Sequelize = db.Sequelize;
const Op = Sequelize.Op;

module.exports = class Billing_statementsDBApi {

    static async create(data, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        const billing_statements = await db.billing_statements.create(
            {
                id: data.id || undefined,

        statement_number: data.statement_number
        ||
        null
            ,

        submission_date: data.submission_date
        ||
        null
            ,

        status: data.status
        ||
        null
            ,

            importHash: data.importHash || null,
            createdById: currentUser.id,
            updatedById: currentUser.id,
    },
        { transaction },
    );

        return billing_statements;
    }

    static async bulkImport(data, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        // Prepare data - wrapping individual data transformations in a map() method
        const billing_statementsData = data.map((item, index) => ({
                id: item.id || undefined,

                statement_number: item.statement_number
            ||
            null
            ,

                submission_date: item.submission_date
            ||
            null
            ,

                status: item.status
            ||
            null
            ,

            importHash: item.importHash || null,
            createdById: currentUser.id,
            updatedById: currentUser.id,
            createdAt: new Date(Date.now() + index * 1000),
    }));

        // Bulk create items
        const billing_statements = await db.billing_statements.bulkCreate(billing_statementsData, { transaction });

        return billing_statements;
    }

    static async update(id, data, options) {
        const currentUser = (options && options.currentUser) || {id: null};
        const transaction = (options && options.transaction) || undefined;

        const billing_statements = await db.billing_statements.findByPk(id, {}, {transaction});

        const updatePayload = {};

        if (data.statement_number !== undefined) updatePayload.statement_number = data.statement_number;

        if (data.submission_date !== undefined) updatePayload.submission_date = data.submission_date;

        if (data.status !== undefined) updatePayload.status = data.status;

        updatePayload.updatedById = currentUser.id;

        await billing_statements.update(updatePayload, {transaction});

        return billing_statements;
    }

    static async deleteByIds(ids, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        const billing_statements = await db.billing_statements.findAll({
            where: {
                id: {
                    [Op.in]: ids,
                },
            },
            transaction,
        });

        await db.sequelize.transaction(async (transaction) => {
            for (const record of billing_statements) {
                await record.update(
                    {deletedBy: currentUser.id},
                    {transaction}
                );
            }
            for (const record of billing_statements) {
                await record.destroy({transaction});
            }
        });

        return billing_statements;
    }

    static async remove(id, options) {
        const currentUser = (options && options.currentUser) || {id: null};
        const transaction = (options && options.transaction) || undefined;

        const billing_statements = await db.billing_statements.findByPk(id, options);

        await billing_statements.update({
            deletedBy: currentUser.id
        }, {
            transaction,
        });

        await billing_statements.destroy({
            transaction
        });

        return billing_statements;
    }

    static async findBy(where, options) {
        const transaction = (options && options.transaction) || undefined;

        const billing_statements = await db.billing_statements.findOne(
            { where },
            { transaction },
        );

        if (!billing_statements) {
            return billing_statements;
        }

        const output = billing_statements.get({plain: true});

        return output;
    }

    static async findAll(filter, options) {
        const limit = filter.limit || 0;
        let offset = 0;
        let where = {};
        const currentPage = +filter.page;

        const user = (options && options.currentUser) || null;

        offset = currentPage * limit;

        const orderBy = null;

        const transaction = (options && options.transaction) || undefined;

        let include = [];

        if (filter) {
            if (filter.id) {
                where = {
                    ...where,
                    ['id']: Utils.uuid(filter.id),
                };
            }

                if (filter.statement_number) {
                    where = {
                        ...where,
                        [Op.and]: Utils.ilike(
                            'billing_statements',
                            'statement_number',
                            filter.statement_number,
                        ),
                    };
                }

            if (filter.submission_dateRange) {
                const [start, end] = filter.submission_dateRange;

                if (start !== undefined && start !== null && start !== '') {
                    where = {
                        ...where,
                    submission_date: {
                    ...where.submission_date,
                            [Op.gte]: start,
                    },
                };
                }

                if (end !== undefined && end !== null && end !== '') {
                    where = {
                        ...where,
                    submission_date: {
                    ...where.submission_date,
                            [Op.lte]: end,
                    },
                };
                }
            }

            if (filter.active !== undefined) {
                where = {
                    ...where,
                    active: filter.active === true || filter.active === 'true'
                };
            }

            if (filter.status) {
                where = {
                    ...where,
                status: filter.status,
            };
            }

            if (filter.createdAtRange) {
                const [start, end] = filter.createdAtRange;

                if (start !== undefined && start !== null && start !== '') {
                    where = {
                        ...where,
                        ['createdAt']: {
                            ...where.createdAt,
                            [Op.gte]: start,
                        },
                    };
                }

                if (end !== undefined && end !== null && end !== '') {
                    where = {
                        ...where,
                        ['createdAt']: {
                            ...where.createdAt,
                            [Op.lte]: end,
                        },
                    };
                }
            }
        }

        const queryOptions = {
            where,
            include,
            distinct: true,
            order: filter.field && filter.sort
                ? [[filter.field, filter.sort]]
                : [['createdAt', 'desc']],
            transaction: options?.transaction,
            logging: console.log
        };

        if (!options?.countOnly) {
            queryOptions.limit = limit ? Number(limit) : undefined;
            queryOptions.offset = offset ? Number(offset) : undefined;
        }

        try {
            const { rows, count } = await db.billing_statements.findAndCountAll(queryOptions);

            return {
                rows: options?.countOnly ? [] : rows,
                count: count
            };
        } catch (error) {
            console.error('Error executing query:', error);
            throw error;
        }
    }

    static async findAllAutocomplete(query, limit, offset) {
        let where = {};

        if (query) {
            where = {
                [Op.or]: [
                    { ['id']: Utils.uuid(query) },
                    Utils.ilike(
                        'billing_statements',
                        'statement_number',
                        query,
                    ),
                ],
            };
        }

        const records = await db.billing_statements.findAll({
            attributes: [ 'id', 'statement_number' ],
            where,
            limit: limit ? Number(limit) : undefined,
            offset: offset ? Number(offset) : undefined,
            orderBy: [['statement_number', 'ASC']],
        });

        return records.map((record) => ({
            id: record.id,
            label: record.statement_number,
        }));
    }

};


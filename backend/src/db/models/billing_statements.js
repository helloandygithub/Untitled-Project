const config = require('../../config');
const providers = config.providers;
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const moment = require('moment');

module.exports = function(sequelize, DataTypes) {
  const billing_statements = sequelize.define(
    'billing_statements',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

statement_number: {
        type: DataTypes.TEXT,

      },

submission_date: {
        type: DataTypes.DATE,

      },

status: {
        type: DataTypes.ENUM,

        values: [

"pending",

"approved",

"rejected"

        ],

      },

      importHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
        unique: true,
      },
    },
    {
      timestamps: true,
      paranoid: true,
      freezeTableName: true,
    },
  );

  billing_statements.associate = (db) => {

    db.billing_statements.belongsTo(db.users, {
      as: 'createdBy',
    });

    db.billing_statements.belongsTo(db.users, {
      as: 'updatedBy',
    });
  };

  return billing_statements;
};


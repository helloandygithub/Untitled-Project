const config = require('../../config');
const providers = config.providers;
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const moment = require('moment');

module.exports = function(sequelize, DataTypes) {
  const virtual_goods = sequelize.define(
    'virtual_goods',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

name: {
        type: DataTypes.TEXT,

      },

points_cost: {
        type: DataTypes.DECIMAL,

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

  virtual_goods.associate = (db) => {

    db.virtual_goods.belongsTo(db.users, {
      as: 'createdBy',
    });

    db.virtual_goods.belongsTo(db.users, {
      as: 'updatedBy',
    });
  };

  return virtual_goods;
};


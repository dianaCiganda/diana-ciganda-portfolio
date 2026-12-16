import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrders1797284122959 implements MigrationInterface {
    name = 'CreateOrders1797284122959'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`orders\` (\`id\` int NOT NULL AUTO_INCREMENT, \`customerName\` varchar(100) NOT NULL, \`email\` varchar(150) NOT NULL, \`phone\` varchar(30) NOT NULL, \`address\` text NOT NULL, \`status\` varchar(30) NOT NULL DEFAULT 'pending', \`total\` decimal(10,2) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`order_items\` (\`id\` int NOT NULL AUTO_INCREMENT, \`productId\` int NOT NULL, \`productName\` varchar(100) NOT NULL, \`unitPrice\` decimal(10,2) NOT NULL, \`quantity\` int NOT NULL, \`subtotal\` decimal(10,2) NOT NULL, \`orderId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`order_items\` ADD CONSTRAINT \`FK_f1d359a55923bb45b057fbdab0d\` FOREIGN KEY (\`orderId\`) REFERENCES \`orders\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`order_items\` DROP FOREIGN KEY \`FK_f1d359a55923bb45b057fbdab0d\``);
        await queryRunner.query(`DROP TABLE \`order_items\``);
        await queryRunner.query(`DROP TABLE \`orders\``);
    }

}

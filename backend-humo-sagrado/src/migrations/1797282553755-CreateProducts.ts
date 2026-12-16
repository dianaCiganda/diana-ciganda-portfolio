import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProducts1797282553755 implements MigrationInterface {
    name = 'CreateProducts1797282553755'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`products\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(100) NOT NULL, \`category\` varchar(100) NOT NULL, \`description\` text NOT NULL, \`price\` decimal(10,2) NOT NULL, \`available\` tinyint NOT NULL DEFAULT 1, \`image\` varchar(255) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`products\``);
    }

}

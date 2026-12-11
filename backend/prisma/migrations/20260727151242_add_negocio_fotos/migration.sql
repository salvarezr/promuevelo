-- AlterTable
ALTER TABLE `Negocio` ADD COLUMN `banner_url` VARCHAR(500) NULL,
    ADD COLUMN `logo_url` VARCHAR(500) NULL;

-- CreateTable
CREATE TABLE `FotoNegocio` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `url` VARCHAR(500) NOT NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `FotoNegocio_negocio_id_idx`(`negocio_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FotoNegocio` ADD CONSTRAINT `FotoNegocio_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

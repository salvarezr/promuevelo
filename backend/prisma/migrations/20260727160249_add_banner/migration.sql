-- CreateTable
CREATE TABLE `Banner` (
    `id` VARCHAR(36) NOT NULL,
    `titulo` VARCHAR(200) NOT NULL,
    `subtitulo` VARCHAR(300) NULL,
    `imagen_url` VARCHAR(500) NULL,
    `cta_texto` VARCHAR(100) NOT NULL,
    `cta_link` VARCHAR(300) NOT NULL,
    `orden` INTEGER NOT NULL DEFAULT 0,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Banner_activo_orden_idx`(`activo`, `orden`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

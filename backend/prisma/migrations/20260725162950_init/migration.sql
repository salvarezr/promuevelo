-- CreateTable
CREATE TABLE `Ciudad` (
    `id` VARCHAR(36) NOT NULL,
    `nombre` VARCHAR(120) NOT NULL,
    `region` VARCHAR(120) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Categoria` (
    `id` VARCHAR(36) NOT NULL,
    `nombre` VARCHAR(120) NOT NULL,
    `icono` VARCHAR(120) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Negocio` (
    `id` VARCHAR(36) NOT NULL,
    `ciudad_id` VARCHAR(36) NOT NULL,
    `categoria_id` VARCHAR(36) NOT NULL,
    `nombre` VARCHAR(200) NOT NULL,
    `descripcion` TEXT NULL,
    `direccion` VARCHAR(255) NULL,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `telefono` VARCHAR(50) NULL,
    `verificado` BOOLEAN NOT NULL DEFAULT false,
    `plan_actual` ENUM('free', 'mensual', 'anual', 'bajo_demanda') NOT NULL DEFAULT 'free',
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Negocio_email_key`(`email`),
    INDEX `Negocio_ciudad_id_idx`(`ciudad_id`),
    INDEX `Negocio_categoria_id_idx`(`categoria_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Horario` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `dia_semana` TINYINT NOT NULL,
    `hora_apertura` VARCHAR(5) NOT NULL,
    `hora_cierre` VARCHAR(5) NOT NULL,

    INDEX `Horario_negocio_id_idx`(`negocio_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EnlaceNegocio` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `plataforma` ENUM('instagram', 'facebook', 'whatsapp', 'booking', 'airbnb', 'sitio_web', 'otro') NOT NULL,
    `url` VARCHAR(500) NOT NULL,

    INDEX `EnlaceNegocio_negocio_id_idx`(`negocio_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Compra` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `monto_total_clp` INTEGER NOT NULL,
    `pasarela` VARCHAR(50) NULL,
    `estado` ENUM('pendiente', 'pagada', 'fallida', 'cortesia') NOT NULL DEFAULT 'pendiente',
    `fecha_compra` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Compra_negocio_id_idx`(`negocio_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DiaPublicado` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `compra_id` VARCHAR(36) NOT NULL,
    `fecha` DATE NOT NULL,
    `estado` ENUM('activo', 'vencido') NOT NULL DEFAULT 'activo',

    INDEX `DiaPublicado_negocio_id_idx`(`negocio_id`),
    INDEX `DiaPublicado_compra_id_idx`(`compra_id`),
    INDEX `DiaPublicado_fecha_idx`(`fecha`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Usuario` (
    `id` VARCHAR(36) NOT NULL,
    `nombre` VARCHAR(150) NOT NULL,
    `email` VARCHAR(255) NOT NULL,

    UNIQUE INDEX `Usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Resena` (
    `id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,
    `usuario_id` VARCHAR(36) NOT NULL,
    `puntaje` TINYINT NOT NULL,
    `comentario` TEXT NULL,

    INDEX `Resena_negocio_id_idx`(`negocio_id`),
    INDEX `Resena_usuario_id_idx`(`usuario_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Favorito` (
    `usuario_id` VARCHAR(36) NOT NULL,
    `negocio_id` VARCHAR(36) NOT NULL,

    INDEX `Favorito_negocio_id_idx`(`negocio_id`),
    PRIMARY KEY (`usuario_id`, `negocio_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Negocio` ADD CONSTRAINT `Negocio_ciudad_id_fkey` FOREIGN KEY (`ciudad_id`) REFERENCES `Ciudad`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Negocio` ADD CONSTRAINT `Negocio_categoria_id_fkey` FOREIGN KEY (`categoria_id`) REFERENCES `Categoria`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Horario` ADD CONSTRAINT `Horario_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EnlaceNegocio` ADD CONSTRAINT `EnlaceNegocio_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Compra` ADD CONSTRAINT `Compra_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DiaPublicado` ADD CONSTRAINT `DiaPublicado_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DiaPublicado` ADD CONSTRAINT `DiaPublicado_compra_id_fkey` FOREIGN KEY (`compra_id`) REFERENCES `Compra`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Resena` ADD CONSTRAINT `Resena_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Resena` ADD CONSTRAINT `Resena_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `Usuario`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Favorito` ADD CONSTRAINT `Favorito_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `Usuario`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Favorito` ADD CONSTRAINT `Favorito_negocio_id_fkey` FOREIGN KEY (`negocio_id`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


WITH catalog (name, brand, price, memory, power, purpose, image) AS (
  VALUES
    ('GeForce RTX 4060', 'NVIDIA', 189000, '8 ГБ GDDR6', 115, 'Для игр в Full HD.', 'img/gpu-rtx-4060.svg'),
    ('GeForce RTX 4070 SUPER', 'NVIDIA', 389000, '12 ГБ GDDR6X', 220, 'Для 1440p и рендера.', 'img/gpu-rtx-4070-super.svg'),
    ('GeForce RTX 4080 SUPER', 'NVIDIA', 679000, '16 ГБ GDDR6X', 320, 'Для 4K и видеомонтажа.', 'img/gpu-rtx-4080-super.svg'),
    ('GeForce RTX 5070', 'NVIDIA', 429000, '12 ГБ GDDR7', 250, 'Для 1440p и нейросетей.', 'img/gpu-rtx-5070.svg'),
    ('Radeon RX 7600', 'AMD', 159000, '8 ГБ GDDR6', 165, 'Для игр в Full HD.', 'img/gpu-rx-7600.svg'),
    ('Radeon RX 7800 XT', 'AMD', 309000, '16 ГБ GDDR6', 263, 'Для 1440p с запасом.', 'img/gpu-rx-7800-xt.svg'),
    ('Radeon RX 7900 XTX', 'AMD', 569000, '24 ГБ GDDR6', 355, 'Для 4K и тяжёлых 3D-сцен.', 'img/gpu-rx-7900-xtx.svg'),
    ('Intel Arc B580', 'Intel', 149000, '12 ГБ GDDR6', 190, 'Бюджетный выбор для 1440p.', 'img/gpu-arc-b580.svg'),
    ('ASUS Dual GeForce RTX 4060 OC', 'NVIDIA', 199000, '8 ГБ GDDR6', 115, 'Для игр в Full HD.', 'img/gpu-rtx-4060.svg'),
    ('Sapphire PULSE Radeon RX 7600', 'AMD', 169000, '8 ГБ GDDR6', 165, 'Для игр в Full HD.', 'img/gpu-rx-7600.svg')
)
INSERT INTO products (name, brand, price, memory, power, purpose, image)
SELECT * FROM catalog
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE products.name = catalog.name
);

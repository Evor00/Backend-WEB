const sequelize = require('./config/database');
const { Product, Category } = require('./models/associations');
require('dotenv').config();

const categories = [
    'Electrónica',
    'Hogar',
    'Deportes',
    'Moda',
    'Juguetes',
];

const products = [
    { nombre: 'Smartwatch Xiaomi Mi Band 9', precio: 199.90, descripcion: 'Pulsera inteligente con monitoreo de salud', categoria: 'Electrónica', imageUrl: 'https://picsum.photos/seed/smartwatch/400/300' },
    { nombre: 'Audífonos Bluetooth JBL Tune', precio: 149.90, descripcion: 'Audífonos inalámbricos con cancelación de ruido', categoria: 'Electrónica', imageUrl: 'https://picsum.photos/seed/audifonos/400/300' },
    { nombre: 'Laptop Lenovo IdeaPad', precio: 2399.00, descripcion: 'Laptop 15.6" Ryzen 5, 8GB RAM, 512GB SSD', categoria: 'Electrónica', imageUrl: 'https://picsum.photos/seed/laptop/400/300' },
    { nombre: 'Parlante Portátil JBL Go', precio: 99.90, descripcion: 'Parlante Bluetooth resistente al agua', categoria: 'Electrónica', imageUrl: 'https://picsum.photos/seed/parlante/400/300' },

    { nombre: 'Juego de Sábanas King Size', precio: 89.90, descripcion: 'Sábanas de microfibra suave, 4 piezas', categoria: 'Hogar', imageUrl: 'https://picsum.photos/seed/sabanas/400/300' },
    { nombre: 'Set de Ollas Antiadherentes', precio: 249.90, descripcion: 'Juego de 5 ollas con recubrimiento antiadherente', categoria: 'Hogar', imageUrl: 'https://picsum.photos/seed/ollas/400/300' },
    { nombre: 'Lámpara de Mesa LED', precio: 59.90, descripcion: 'Lámpara regulable con luz cálida y fría', categoria: 'Hogar', imageUrl: 'https://picsum.photos/seed/lampara/400/300' },

    { nombre: 'Balón de Fútbol Nike', precio: 79.90, descripcion: 'Balón profesional tamaño 5', categoria: 'Deportes', imageUrl: 'https://picsum.photos/seed/balon/400/300' },
    { nombre: 'Bicicleta Montañera Aro 29', precio: 1299.00, descripcion: 'Bicicleta todo terreno con 21 cambios', categoria: 'Deportes', imageUrl: 'https://picsum.photos/seed/bicicleta/400/300' },
    { nombre: 'Mancuernas Ajustables 20kg', precio: 189.90, descripcion: 'Par de mancuernas con discos intercambiables', categoria: 'Deportes', imageUrl: 'https://picsum.photos/seed/mancuernas/400/300' },

    { nombre: 'Zapatillas Urbanas Unisex', precio: 159.90, descripcion: 'Zapatillas cómodas para uso diario', categoria: 'Moda', imageUrl: 'https://picsum.photos/seed/zapatillas/400/300' },
    { nombre: 'Mochila Antirrobo', precio: 119.90, descripcion: 'Mochila con puerto USB y compartimento para laptop', categoria: 'Moda', imageUrl: 'https://picsum.photos/seed/mochila/400/300' },
    { nombre: 'Reloj Analógico Clásico', precio: 139.90, descripcion: 'Reloj de cuero con esfera minimalista', categoria: 'Moda', imageUrl: 'https://picsum.photos/seed/reloj/400/300' },

    { nombre: 'Set de Bloques de Construcción', precio: 69.90, descripcion: 'Set de 350 piezas compatible con marcas líderes', categoria: 'Juguetes', imageUrl: 'https://picsum.photos/seed/bloques/400/300' },
    { nombre: 'Drone Mini con Cámara', precio: 229.90, descripcion: 'Drone plegable con cámara HD y control remoto', categoria: 'Juguetes', imageUrl: 'https://picsum.photos/seed/drone/400/300' },
];

const seed = async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ alter: true });

        const categoryMap = {};
        for (const nombre of categories) {
            const [category] = await Category.findOrCreate({ where: { nombre } });
            categoryMap[nombre] = category.id;
        }
        console.log(`Categorías listas: ${categories.length}`);

        let created = 0;
        for (const p of products) {
            const [, wasCreated] = await Product.findOrCreate({
                where: { nombre: p.nombre },
                defaults: {
                    precio: p.precio,
                    descripcion: p.descripcion,
                    categoryId: categoryMap[p.categoria],
                    imageUrl: p.imageUrl,
                },
            });
            if (wasCreated) created++;
        }
        console.log(`Productos creados: ${created} (de ${products.length} en el seed)`);

        process.exit(0);
    } catch (error) {
        console.error('Error al poblar la base de datos:', error);
        process.exit(1);
    }
};

seed();

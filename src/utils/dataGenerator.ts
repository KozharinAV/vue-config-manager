import type { Config, Column, TableData } from '@/types';

// Russian data for mock generation
const russianNames = [
    'Товар А', 'Товар Б', 'Товар В', 'Товар Г', 'Товар Д',
    'Изделие 1', 'Изделие 2', 'Изделие 3', 'Изделие 4', 'Изделие 5',
    'Продукт X', 'Продукт Y', 'Продукт Z', 'Продукт Alpha', 'Продукт Beta',
    'Компонент А', 'Компонент Б', 'Компонент В', 'Компонент Г', 'Компонент Д'
];

const russianCategories = [
    'Электроника', 'Одежда', 'Обувь', 'Книги', 'Спорт',
    'Дом и сад', 'Авто', 'Красота', 'Здоровье', 'Игрушки',
    'Компьютеры', 'Телефоны', 'Планшеты', 'Аксессуары', 'Мебель'
];

const russianDescriptions = [
    'Высококачественный продукт для повседневного использования',
    'Инновационное решение для современных потребностей',
    'Надежный товар с гарантией качества',
    'Экологически чистый продукт',
    'Современный дизайн и функциональность',
    'Профессиональное оборудование',
    'Бытовой товар для комфорта',
    'Специализированное решение',
    'Универсальный продукт',
    'Премиум качество по доступной цене'
];

// Helper functions
const getRandomElement = <T>(array: T[]): T => {
    return array[Math.floor(Math.random() * array.length)];
};

const getRandomNumber = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getRandomPrice = (): number => {
    return Math.round((Math.random() * 10000 + 100) * 100) / 100;
};

const generateId = (): string => {
    return Math.random().toString(36).substr(2, 9);
};

const generateSku = (): string => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let sku = '';

    for (let i = 0; i < 3; i++) {
        sku += letters.charAt(Math.floor(Math.random() * letters.length));
    }

    for (let i = 0; i < 6; i++) {
        sku += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }

    return sku;
};

const generateImageUrl = (): string => {
    const width = getRandomNumber(200, 800);
    const height = getRandomNumber(200, 600);
    return `https://picsum.photos/${width}/${height}?random=${Math.random()}`;
};

// Main data generation function
export const generateDataForConfig = async (
    config: Config | undefined,
    getAvailableColumns: () => Column[]
): Promise<TableData[]> => {
    if (!config) {
        console.log('No config provided, returning empty data');
        return [];
    }

    console.log('Generating data for config:', config.name, 'with columns:', config.columns);

    const availableColumns = getAvailableColumns();
    const columnMap = new Map(availableColumns.map(col => [col.id, col]));

    const data: TableData[] = [];
    const itemCount = getRandomNumber(15, 50); // Generate 15-50 items

    for (let i = 0; i < itemCount; i++) {
        const item: TableData = {
            id: generateId()
        };

        // Generate data for each column in the config
        for (const columnId of config.columns) {
            const column = columnMap.get(columnId);
            if (!column) continue;

            switch (columnId) {
                case 'id':
                    item.id = generateId();
                    break;
                case 'name':
                    item.name = getRandomElement(russianNames);
                    break;
                case 'description':
                    item.description = getRandomElement(russianDescriptions);
                    break;
                case 'price':
                    item.price = getRandomPrice();
                    break;
                case 'category':
                    item.category = getRandomElement(russianCategories);
                    break;
                case 'stock':
                    item.stock = getRandomNumber(0, 100);
                    break;
                case 'sku':
                    item.sku = generateSku();
                    break;
                case 'image_url':
                    item.image_url = generateImageUrl();
                    break;
                default:
                    // For unknown columns, generate a simple string
                    item[columnId] = `Значение ${i + 1}`;
            }
        }

        data.push(item);
    }

    console.log(`Generated ${data.length} items for config:`, config.name);
    return data;
};

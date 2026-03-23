import * as inquirer from 'inquirer';

interface Car {
    id: number;
    manufacturer: string;
    model: string;
    year: number;
    isUsed: boolean;
    price: number;
}

class CarCatalog {
    private cars: Car[] = [];
    private nextId: number = 1;

    create(manufacturer: string, model: string, year: number, isUsed: boolean, price: number): Car {
        const car: Car = {
            id: this.nextId++,
            manufacturer,
            model,
            year,
            isUsed,
            price
        };
        this.cars.push(car);
        return car;
    }

    getAll(): Car[] {
        return this.cars;
    }

    getById(id: number): Car | undefined {
        return this.cars.find(car => car.id === id);
    }

    update(id: number, updates: Partial<Omit<Car, 'id'>>): Car | null {
        const index = this.cars.findIndex(car => car.id === id);
        if (index === -1) return null;
        
        this.cars[index] = { ...this.cars[index], ...updates };
        return this.cars[index];
    }

    delete(id: number): boolean {
        const index = this.cars.findIndex(car => car.id === id);
        if (index === -1) return false;
        
        this.cars.splice(index, 1);
        return true;
    }

    displayCar(car: Car): void {
        const condition = car.isUsed ? 'Б/У' : 'Новая';
        console.log(`\n[ID: ${car.id}] ${car.manufacturer} ${car.model}`);
        console.log(`  Год выпуска: ${car.year}`);
        console.log(`  Состояние: ${condition}`);
        console.log(`  Цена: ${car.price.toLocaleString('ru-RU')} руб.`);
    }

    displayAll(): void {
        if (this.cars.length === 0) {
            console.log('\nКаталог пуст');
            return;
        }
        console.log('\n=== КАТАЛОГ МАШИН ===');
        this.cars.forEach(car => this.displayCar(car));
    }
}

const catalog = new CarCatalog();

async function showMainMenu(): Promise<void> {
    let running = true;
    while (running) {
        const { action } = await inquirer.prompt([{
            type: 'list',
            name: 'action',
            message: 'Выберите действие:',
            choices: [
                { name: '1. Добавить машину', value: 'create' },
                { name: '2. Показать все машины', value: 'read' },
                { name: '3. Найти машину по ID', value: 'readOne' },
                { name: '4. Обновить машину', value: 'update' },
                { name: '5. Удалить машину', value: 'delete' },
                { name: '6. Выход', value: 'exit' }
            ]
        }]);

        switch (action) {
            case 'create':
                await createCar();
                await pause();
                break;
            case 'read':
                catalog.displayAll();
                await pause();
                break;
            case 'readOne':
                await findCarById();
                await pause();
                break;
            case 'update':
                await updateCar();
                await pause();
                break;
            case 'delete':
                await deleteCar();
                await pause();
                break;
            case 'exit':
                console.log('\nДо свидания!');
                running = false;
                break;
        }
    }
}

async function pause(): Promise<void> {
    await inquirer.prompt([{
        type: 'input',
        name: 'continue',
        message: 'Нажмите Enter для продолжения...'
    }]);
}

async function createCar(): Promise<void> {
    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'manufacturer',
            message: 'Введите компанию-производителя:'
        },
        {
            type: 'input',
            name: 'model',
            message: 'Введите модель:'
        },
        {
            type: 'number',
            name: 'year',
            message: 'Введите год выпуска:',
            validate: (value: number) => value > 1900 && value <= new Date().getFullYear() + 1 ? true : 'Введите корректный год'
        },
        {
            type: 'list',
            name: 'isUsed',
            message: 'Состояние машины:',
            choices: [
                { name: 'Новая', value: false },
                { name: 'Б/У', value: true }
            ]
        },
        {
            type: 'number',
            name: 'price',
            message: 'Введите цену (руб.):',
            validate: (value: number) => value > 0 ? true : 'Цена должна быть положительной'
        }
    ]);

    const car = catalog.create(
        answers.manufacturer,
        answers.model,
        answers.year,
        answers.isUsed,
        answers.price
    );

    console.log(`\nМашина добавлена с ID: ${car.id}`);
}

async function findCarById(): Promise<void> {
    const { id } = await inquirer.prompt([{
        type: 'number',
        name: 'id',
        message: 'Введите ID машины:'
    }]);

    const car = catalog.getById(id);
    if (car) {
        catalog.displayCar(car);
    } else {
        console.log('\nМашина не найдена');
    }
}

async function updateCar(): Promise<void> {
    const { id } = await inquirer.prompt([{
        type: 'number',
        name: 'id',
        message: 'Введите ID машины для обновления:'
    }]);

    const car = catalog.getById(id);
    if (!car) {
        console.log('\nМашина не найдена');
        return;
    }

    console.log('\nТекущие данные:');
    catalog.displayCar(car);
    console.log('\nВведите новые значения (оставьте пустым для сохранения текущего):');

    const updates = await inquirer.prompt([
        {
            type: 'input',
            name: 'manufacturer',
            message: `Компания-производитель [${car.manufacturer}]:`,
            default: car.manufacturer
        },
        {
            type: 'input',
            name: 'model',
            message: `Модель [${car.model}]:`,
            default: car.model
        },
        {
            type: 'number',
            name: 'year',
            message: `Год выпуска [${car.year}]:`,
            default: car.year
        },
        {
            type: 'list',
            name: 'isUsed',
            message: `Состояние [${car.isUsed ? 'Б/У' : 'Новая'}]:`,
            choices: [
                { name: 'Новая', value: false },
                { name: 'Б/У', value: true }
            ],
            default: car.isUsed
        },
        {
            type: 'number',
            name: 'price',
            message: `Цена [${car.price}]:`,
            default: car.price
        }
    ]);

    const updated = catalog.update(id, updates);
    if (updated) {
        console.log('\nДанные обновлены:');
        catalog.displayCar(updated);
    }
}

async function deleteCar(): Promise<void> {
    const { id } = await inquirer.prompt([{
        type: 'number',
        name: 'id',
        message: 'Введите ID машины для удаления:'
    }]);

    const car = catalog.getById(id);
    if (!car) {
        console.log('\nМашина не найдена');
        return;
    }

    const { confirm } = await inquirer.prompt([{
        type: 'confirm',
        name: 'confirm',
        message: `Удалить ${car.manufacturer} ${car.model}?`,
        default: false
    }]);

    if (confirm) {
        catalog.delete(id);
        console.log('\nМашина удалена');
    } else {
        console.log('\nУдаление отменено');
    }
}

async function main(): Promise<void> {
    console.log('=== ДИЛЕРСКИЙ ЦЕНТР ===');
    console.log('Управление каталогом машин\n');
    await showMainMenu();
}

main();
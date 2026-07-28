import React, { useState, useEffect } from "react";
import styles from './style.module.css';

// начальное значение ресурсов, вынес отдельно, брать с одного места
const initState = {water: 100, beans: 200, milk: 1000};
// рецепты. затраты ресурсов на каждый напиток
const COFFEE_RECIPE = {espresso: {water: 20, beans: 20},
                        latte: {water: 10, beans: 20, milk: 150}};


export function Coffee(){

    // установка всех переменных в рамках компанента
    const [stateWater, setWater] = useState(initState.water);
    const [stateBeans, setBeans] = useState(initState.beans);
    const [stateMilk, setMilk] = useState(initState.milk);
    const [stateCoffeeType, setCoffeeType] = useState('espresso');
    const [stateStatus, setStatus] = useState('idle');

    const [stateMessage, setMessage] = useState(); //для отображения сообщений (вне ТЗ)

    // интерфейс для проверки нужного количества ресурсов,
    // мне кажется удобно использовать его, не прописывая алгоритм под каждый рецепт отдельно
    const resourceMap = {water: {state: stateWater, set: setWater},
        beans: {state: stateBeans, set: setBeans},
        milk: {state: stateMilk, set: setMilk},
        states: [stateWater, stateBeans, stateMilk]};

    // функция обертка для проверки ресурсов, данная функция проверяет хватает ли ресурсов для приготовления выбранного напитка
    // так же для в эту функция можно добавить доболнительные функции для проверки особых условий
    // например как в п2.2 для проверки уровня воды не ниже 20% (можно легко назначить дополнительные проверки без переписывания логики).
    // функция возвращает множества недостающих ресурсов
    // данный подход я выбрал для использования его как в общей проверки ресурсов так и для форматирования кнопок под конкретный ресурс
    function wrapperCheckoutResources(...funcs){
        let missingResources = new Set;
        Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                if (resourceMap[ingredient].state < value) {
                    missingResources.add(`${ingredient}`);
                    }});
        if (funcs && funcs.length > 0){
            funcs.forEach(func => {
                const result = func();
                if (result) missingResources.add(result)})
        }
        return missingResources;
    }

    // функция для проверки соответсвия уровня воды не ниже минимума согласно ТЗ п2.2
    function checkWaterMinimum(){
        return resourceMap.water.state < 20 ? 'water' : null
    }

    // сборка единой функции для проверки ресурсов
    const checkoutResources = () => {
        return wrapperCheckoutResources(checkWaterMinimum)
    }

    // функция для добавления любых ресурсов
    // функция привязана к кнопкам отвечающие за добавления ресурсов
    // Добавление ресурсов происходит на полный установленный объём,
    // это дает возможность не переполнять ресурсы сверх объема кофемашины
    // и как следствия избежать необходимости в логике проверки переполнения ресурсов
    function addResource(event){
        const resource = event.target.dataset.resource;
        resourceMap[resource].set(initState[resource]);
    }

    // данный хук используется в основном для обновления состояний после пополнения ресурсов и смены напитка
    // из-за установленых задержек после приготовления напитка и уменьшения ресурсов, порядок рендера (из-за смены состояний и ресурсов) и задержек в том порядке,
    // что нарушал логику работы программы. И после приготовления напитка на проверке при отрабатывании статуса "ready" всегда возвращался статус "idle" даже если ресурсов было недостаточно
    // const [stateMissingResources, setMissingResources] = useState([]);
    // useEffect(() => {
    // setMissingResources(checkoutResources());
    // }, [stateWater, stateBeans, stateMilk, stateCoffeeType]);
    useEffect(() => {
        if (stateStatus === 'error' || stateStatus === 'idle' ){
            const result = checkoutResources();
            if (result.size > 0){
                setStatus('error');
            } else {
                setStatus('idle');
            }
        }
    }, [...resourceMap.states, stateCoffeeType]);

    // по логике похоже на reduser
    useEffect(() => {
        let cleanupTimer;
        switch(stateStatus){
            case 'ready':
                setMessage('Кофе готов!');
                console.log('Кофе готов!');
                // при статусе "ready" выполняется задержка 5 секунд
                // данный статус говорит о том, что напиток успешно приготовился
                // согласно ТЗ п2.2 после 5 секунд задержки статус с "ready" меняется на "idle",
                // но если ресурсов не будет достаточно, то напиток приготовиться не сможет и будет необходимо вывести ошибку
                // для этого после приготовления напитка осуществляется проверка ресурсов, при недостатке ресурсов статус ошибки выведется с задержкой
                let func;
                if (checkoutResources().size === 0){
                    func = () => {
                        setStatus('idle');
                    }
                } else {
                    func = () => {
                        setStatus('error');
                    }
                }
                const timer1 = setTimeout(func, 5000);
                cleanupTimer = timer1;
                break;
            case 'brewing':
                setMessage(`${stateCoffeeType} готовится...`);
                // Таймер для приготовления кофе согласно ТЗ п2.2
                const timer2 = setTimeout(() => {
                    Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                        resourceMap[ingredient].set(prev => prev - value)});
                    setStatus('ready');
                }, 3000);
                cleanupTimer = timer2;
                break;
            case 'error':
                if (checkoutResources().size === 0){
                    setStatus('idle');
                }
                setMessage(`Не хватает ${[...checkoutResources()].join(', ')}`);
                console.log(stateMessage);
                break;
            case 'idle':
                setMessage('Готов к приготовлению кофе');
                break;
            default:
                return;
        }
        return () => {
            if (cleanupTimer){
                clearTimeout(cleanupTimer);
            }
        }
    }, [stateStatus]);

    return(
        <>
            <div>
                <h1>Coffee</h1>
            </div>
            <div className = {stateStatus === 'brewing' ? styles.animationShaking : null}>
                <div>
                    <div className = {styles.contenerProgressbar}>
                        <div className={styles.displayProgressbar}
                        style={{width: `${stateWater/initState.water*100}%`, backgroundColor: `${checkoutResources().has('water') ? 'red' : 'blue'}`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                            Water: {resourceMap.water.state} %
                        </div>
                    </div>
                    <div className={styles.contenerProgressbar}>
                        <div className={styles.displayProgressbar}
                        style={{width: `${stateBeans/initState.beans*100}%`, backgroundColor: `${checkoutResources().has('beans') ? 'red' : 'blue'}`, transition: 'width 0.5s ease-in-out'}}>
                            Beans: {resourceMap.beans.state} г
                        </div>
                    </div>
                    <div className={styles.contenerProgressbar}>
                        <div className={styles.displayProgressbar}
                        style={{width: `${stateMilk/initState.milk*100}%`, backgroundColor: `${checkoutResources().has('milk') ? 'red' : 'blue'}`, transition: 'width 1.5s ease-in-out'}}>
                            Milk: {resourceMap.milk.state} мл
                        </div>
                    </div>
                    <div className={styles.displayText}>
                        <p>Status: {stateStatus}</p>
                        <p>{stateMessage}</p>
                    </div>
                </div>
                {/* выбор напитка создан в формате Grid согласно ТЗ п3.1*/}
                <div className={styles.grid} > 
                    <div className={styles.gridItem} onClick={() => setCoffeeType('espresso')} style={{backgroundColor: stateCoffeeType === 'espresso' ? '#f0f0f0' : 'grey'}}>
                        <p>☕</p>
                        <p>Espresso</p>
                    </div>
                    <div className={styles.gridItem} onClick={() => setCoffeeType('latte')} style={{backgroundColor: stateCoffeeType === 'latte' ? '#f0f0f0' : 'grey'}}>
                        <p>🥛</p>
                        <p>latte</p>
                    </div>
                </div>
                <div>
                    <button 
                        className={checkoutResources().size === 0 ? styles.buttonStart : styles.buttonNonStart} // Состаяние кнопри прописано в model.css согласно ТЗ п3.1
                        onClick = {() => checkoutResources().size === 0 ? setStatus('brewing') : null}>
                        старт
                    </button>
                    <button
                        data-resource = 'water'
                        style={{backgroundColor: checkoutResources().has('water') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить воды
                    </button>
                    <button 
                        data-resource = 'beans'
                        style={{backgroundColor: checkoutResources().has('beans') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить кофе
                    </button>
                    <button
                        data-resource = 'milk'
                        style={{backgroundColor: checkoutResources().has('milk') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить молоко
                    </button>
                </div>
            </div>
        </>
    );
};
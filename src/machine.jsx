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
    const [stateCoffeeType, setCoffeType] = useState('espresso');
    const [stateStatus, setStatus] = useState('idle');

    const [stateMessage, setMessage] = useState(); //для отображения сообщений (вне ТЗ)

    // интерфейс для проверки нужного количества ресурсов,
    // мне кажется удобно использовать его, не прописывая алгоритм под каждый рецепт отдельно
    const resourceMap = {water: {state: stateWater, set: setWater},
        beans: {state: stateBeans, set: setBeans},
        milk: {state: stateMilk, set: setMilk}};

    function checkoutResources(){
        let missingResources = [];
        Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                if (resourceMap[ingredient].state < value) {
                    missingResources.push(`${ingredient}`);
                    }});
        return missingResources;
    }

    function resourcesSetStatus(){
        if (stateStatus === 'error' || stateStatus === 'idle' ){
            const result = checkoutResources();
            if (result.length > 0){
                setStatus('error');
                setMessage(`Не хватает ${result.join(', ')}`);
            } else {
                setStatus('idle');
                setMessage('Готов к приготовлению кофе');
            }
        }
    }

    function addResource(event){
        const resource = event.target.dataset.resource;
        resourceMap[resource].set(initState[resource]);
    }

    useEffect(() => {
        if (stateStatus === 'error' || stateStatus === 'idle' ){
            const result = checkoutResources();
            if (result.length > 0){
                setStatus('error');
                setMessage(`Не хватает ${result.join(', ')}`);
            } else {
                setStatus('idle');
                setMessage('Готов к приготовлению кофе');
            }
        }
    }, [stateWater, stateBeans, stateMilk, stateCoffeeType]);

    // один useEffect, по логике похож на reduser
    useEffect(() => {
        let cleanupTimer;
        console.log(stateStatus, stateWater, stateBeans, stateMilk, checkoutResources());
        switch(stateStatus){
            case 'ready':
                setMessage('Кофе готов!');
                console.log('Кофе готов!');
                let func;
                if (checkoutResources().length === 0){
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
                const timer2 = setTimeout(() => {
                    Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                        resourceMap[ingredient].set(prev => prev - value)});  //resourceMap[ingredient].state - value
                    setStatus('ready');
                }, 3000);
                cleanupTimer = timer2;
                break;
            case 'error':
                if (checkoutResources().length === 0){
                    setStatus('idle');
                }
                setMessage(`Не хватает ${checkoutResources().join(', ')}`);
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

    function getStyleProgressbar(data){
        return checkoutResources().includes(data) ? 'display-progressbar display-progressbar-non-resources' : 'display-progressbar display-progressbar-yes-resources';
    }

    return(
        <>
            <div>
                <h1>Coffee</h1>
            </div>
            <div className = {stateStatus === 'brewing' ? 'animation-shaking' : ''}>
                <div>
                    <div className='contener-progressbar'>
                        <div className={getStyleProgressbar('water')}
                        style={{width: `${stateWater/initState.water*100}%`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                            Water: {stateWater}%
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className={getStyleProgressbar('beans')}
                        style={{width: `${stateBeans/initState.beans*100}%`, transition: 'width 0.5s ease-in-out'}}>
                            Beans: {stateBeans}
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className={getStyleProgressbar('milk')}
                        style={{width: `${stateMilk/initState.milk*100}%`, transition: 'width 1.5s ease-in-out'}}>
                            Milk: {stateMilk}
                        </div>
                    </div>
                    <div className="display-text">
                        <p>Status: {stateStatus}</p>
                        <p>{stateMessage}</p>
                    </div>
                </div>
                <div className="grid">
                    <div className="grid-item" onClick={() => setCoffeType('espresso')} style={{backgroundColor: stateCoffeeType === 'espresso' ? '#f0f0f0' : 'grey'}}>
                        <p>☕</p>
                        <p>Espresso</p>
                    </div>
                    <div className="grid-item" onClick={() => setCoffeType('latte')} style={{backgroundColor: stateCoffeeType === 'latte' ? '#f0f0f0' : 'grey'}}>
                        <p>🥛</p>
                        <p>latte</p>
                    </div>
                </div>
                <div>
                    <button 
                        style={{backgroundColor: checkoutResources().length === 0 ? '#dccb90' : 'red'}}
                        onClick = {() => checkoutResources().length === 0 ? setStatus('brewing') : null}>
                        старт
                    </button>
                    {/* Добавление ресурсов происходит на полный установленный объём,
                    это дает возможность не переполнять ресурсы сверх объема кофемашины*/}
                    <button
                        data-resource = 'water'
                        style={{backgroundColor: checkoutResources().includes('water') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить воды
                    </button>
                    <button 
                        data-resource = 'beans'
                        style={{backgroundColor: checkoutResources().includes('beans') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить кофе
                    </button>
                    <button
                        data-resource = 'milk'
                        style={{backgroundColor: checkoutResources().includes('milk') ? 'blue' : '#dccb90'}}
                        onClick = {addResource}>
                        добавить молока
                    </button>
                </div>
            </div>
        </>
    );
};
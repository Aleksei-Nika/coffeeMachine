import React, { useState, useEffect } from "react";
import './style.css';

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

    const [stateMissingResources, setMissingResources] = useState([]);
    const [stateMessage, setMessage] = useState(); //для отображения сообщений (вне ТЗ)

    // интерфейс для проверки нужного количества ресурсов,
    // мне кажется удобно использовать его, не прописывая алгоритм под каждый рецепт отдельно
    const resourceMap = {water: {state: stateWater, set: setWater},
        beans: {state: stateBeans, set: setBeans},
        milk: {state: stateMilk, set: setMilk}};

    useEffect(() => {
        let missingResources = [];
        Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                if (resourceMap[ingredient].state < value) {
                    missingResources.push(`${ingredient}`);
                    }});
        setMissingResources(missingResources);
    }, [stateWater, stateBeans, stateMilk, stateCoffeeType]);

    // один useEffect, по логике похож на reduser
    useEffect(() => {
        let cleanupTimer;
        console.log(stateStatus, stateWater, stateBeans, stateMilk, stateMissingResources);
        switch(stateStatus){
            case 'ready':
                setMessage(`Ваш ${stateCoffeeType} готов!`);
                let func;
                if (stateMissingResources.length === 0){
                    func = () => {
                        setStatus('idle');
                    }
                } else {
                    func = () => {
                        setStatus('error');
                    }
                }
                const timer1 = setTimeout(func, 5000);
                // const timer1 = setTimeout(() => {
                //     if (stateMissingResources.length === 0){
                //         setStatus('idle');
                //     } else {
                //         setStatus('error');
                //     }
                // }, 5000);
                cleanupTimer = timer1;
                break;
            case 'brewing':
                setMessage(`${stateCoffeeType} готовится...`);
                const timer2 = setTimeout(() => {
                    Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                        resourceMap[ingredient].set(prev => prev - value);  //resourceMap[ingredient].state - value
                    setStatus('ready');
                    });
                }, 3000);
                cleanupTimer = timer2;
                break;
            case 'error':
                if (stateMissingResources.length === 0){
                    setStatus('idle');
                }
                setMessage(`Не хватает ${stateMissingResources.join(', ')}`);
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
    }, [stateStatus, stateMissingResources]);


    return(
        <>
            <div>
                <h1>Coffee</h1>
            </div>
            <div className = {stateStatus === 'brewing' ? 'animation-shaking' : ''}>
                <div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateWater/initState.water*100}%`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                            Water: {stateWater}
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateBeans/initState.beans*100}%`, transition: 'width 0.5s ease-in-out'}}>
                            Beans: {stateBeans}
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateMilk/initState.milk*100}%`, transition: 'width 1.5s ease-in-out'}}>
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
                        style={{backgroundColor: stateMissingResources.length === 0 ? '#dccb90' : 'grey'}}
                        onClick = {() => stateMissingResources.length === 0 ? setStatus('brewing') : null}>
                        старт
                    </button>
                    {/* Добавление ресурсов происходит на полный установленный объём,
                    это дает возможность не переполнять ресурсы сверх объема кофемашины*/}
                    <button 
                        style={{backgroundColor: stateMissingResources.includes('water') ? 'blue' : '#dccb90'}}
                        onClick = {() => setWater(initState.water)}>
                        добавить воды
                    </button>
                    <button 
                        style={{backgroundColor: stateMissingResources.includes('beans') ? 'blue' : '#dccb90'}}
                        onClick = {() => setBeans(initState.beans)}>
                        добавить кофе
                    </button>
                    <button
                        style={{backgroundColor: stateMissingResources.includes('milk') ? 'blue' : '#dccb90'}}
                        onClick = {() => setMilk(initState.milk)}>
                        добавить молока
                    </button>
                </div>
            </div>
        </>
    );
};
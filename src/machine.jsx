import React, { useReducer, useEffect } from "react";
import styles from './style.module.css';

const initState = {water: 1000, beans: 100, isBrewing: false, message: null};

const COFFEE_RECIPE = {water: 200, beans: 20};

function reducer(state, action){
    /// action{type:, water:, beans:}
    switch (action.type){
        case 'ADD_WATER':
            if (state.water >= initState.water){
                return {...state, message: 'Ёмкость для вода уже полная!'}
            }
            return {...state, water: initState.water, message: 'Вода добавлена'};
        case 'ADD_BEANS':
            if (state.beans >= initState.beans){
                return {...state, message: 'Ёмкость для зёрен уже полная!'}
            }
            return {...state, beans: initState.beans, message: 'Зерна добавлены'};
        case 'START_BREWING':
            const itemMessage = [];
            if (state.water < action.water){
                itemMessage.push('Добавте воды');
            }
            if (state.beans < action.beans){
                itemMessage.push('Добавте кофе');
            }
            if (itemMessage.length > 0){
                return {...state, message: itemMessage.join(' '), isBrewing: false};
            }
            return {...state, isBrewing: true, message: 'Идёт приготовление кофе', water: state.water - action.water, beans: state.beans - action.beans};
        case 'FINISH_BREWING':
            return {...state,
                message: 'Ваш кофе готов',
                isBrewing: false}
        default:
            return state;
    };
};

export function Coffee(){
    const [state, dispatch] = useReducer(reducer, initState);

    useEffect(() => {
        if (state.isBrewing){
            const timer = setTimeout(() => {
                dispatch({type: 'FINISH_BREWING', water: 200, beans: 20});
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [state.isBrewing]);

    useEffect(() => {
        if (state.message) console.log(state.message);
    }, [state.message]);

    return(
        <>
            <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden'}}>
                <div className={styles.contenerProgressbar}>
                    <div className={styles.displayProgressbar} style={{width: `${state.water/initState.water*100}%`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                        Вода: {state.water}
                    </div>
                </div>
                <div className={styles.contenerProgressbar}>
                    <div className={styles.displayProgressbar} style={{width: `${state.beans/initState.beans*100}%`, transition: 'width 0.5s ease-in-out'}}>
                        Зерна: {state.beans}
                    </div>
                </div>
                <div className={styles.displayText}>
                {state.message ? state.message : 'Готов к приготовлению кофе'} 
                </div>
                <div>
                    <button
                        onClick={() => {dispatch({type: 'START_BREWING', water: COFFEE_RECIPE.water, beans: COFFEE_RECIPE.beans})}}>
                        Приготовить кофе
                    </button>
                    <button onClick={() => {dispatch({type: 'ADD_WATER'})}}>
                        Добавить воду
                    </button>
                    <button onClick={() => {dispatch({type: 'ADD_BEANS'})}}>
                        Добавить зерна
                    </button>
                </div>
            </div>
        </>
    );
};
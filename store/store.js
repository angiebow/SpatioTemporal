import { createStore, applyMiddleware, combineReducers } from "redux";
import thunk from "redux-thunk";
import { taskMiddleware } from "react-palm/tasks";
import keplerGlReducer from "kepler.gl/reducers";

const reducer = combineReducers({
  keplerGl: keplerGlReducer
});

export function makeStore(initialState) {
  return createStore(reducer, initialState, applyMiddleware(taskMiddleware, thunk));
}
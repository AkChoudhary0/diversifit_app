export const SPOT_SCORE_UNITS = [
  { label: 'ROUNDS', value: 'rounds' },
  { label: 'REPS', value: 'reps' },
  { label: 'LBS', value: 'pounds' },
  { label: 'TIME', value: 'time' },
  { label: 'METERS', value: 'meters' },
  { label: 'CALORIES', value: 'calories' },
  { label: 'MILES', value: 'miles' },
  { label: 'POINTS', value: 'points' },
  { label: 'OTHER', value: 'other' },
]

export const getSpotScoreUnitDisplayText = (unit, displayNone = false) => {
  const spotScoreUnit = SPOT_SCORE_UNITS.find((spot_score_unit) => spot_score_unit.value === unit)
  return spotScoreUnit ? (
    spotScoreUnit.value === 'other' && displayNone === false ? '' : spotScoreUnit.label
  ) : ''
}

function compose() {
  var funcs = [];
  for (var _i = 0; _i < arguments.length; _i++) {
      funcs[_i] = arguments[_i];
  }
  var functions = funcs.reverse();
  return function () {
      var args = [];
      for (var _i = 0; _i < arguments.length; _i++) {
          args[_i] = arguments[_i];
      }
      var firstFunction = functions[0], restFunctions = functions.slice(1);
      var result = firstFunction.apply(null, args);
      restFunctions.forEach(function (fnc) {
          result = fnc.call(null, result);
      });
      return result;
  };
}

export { compose }
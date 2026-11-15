import { preferencesActions } from "../actions";
import { preferencesReducer } from "../reducer";
import { DEFAULT_PREFERENCES, type PreferencesState } from "../state";
import { createPreferencesStore } from "../store";

describe("resetting the preferences", () => {
  it("returns every preference to its default", () => {
    const changed: PreferencesState = {
      ...DEFAULT_PREFERENCES,
      theme: "harbour",
      drawerStyle: "wash-cards",
      onboardingCompleted: true,
    };

    expect(preferencesReducer(changed, preferencesActions.reset())).toEqual(DEFAULT_PREFERENCES);
  });

  it("applies the default theme and saves the defaults, so a restart stays reset", () => {
    const applyTheme = jest.fn();
    const save = jest.fn((): Promise<void> => Promise.resolve());
    const store = createPreferencesStore({ applyTheme, save, onSaveFailed: jest.fn() });
    store.dispatch(preferencesActions.themeChanged("harbour"));

    store.dispatch(preferencesActions.reset());

    expect(store.getState()).toEqual(DEFAULT_PREFERENCES);
    expect(applyTheme).toHaveBeenLastCalledWith("system");
    expect(save).toHaveBeenLastCalledWith(DEFAULT_PREFERENCES);
  });
});

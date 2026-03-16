const dependencyState = {
  mongo: {
    required: true,
    status: "down",
    checkedAt: null,
    details: "Mongo not connected",
  },
  redis: {
    required: false,
    status: "down",
    checkedAt: null,
    details: "Redis not connected",
  },
  queue: {
    required: false,
    status: "down",
    checkedAt: null,
    details: "Queue not initialized",
  },
};

export const setDependencyState = (name, status, details = "") => {
  if (!dependencyState[name]) return;

  dependencyState[name] = {
    ...dependencyState[name],
    status,
    checkedAt: new Date().toISOString(),
    details,
  };
};

export const setDependencyRequired = (name, required) => {
  if (!dependencyState[name]) return;
  dependencyState[name] = {
    ...dependencyState[name],
    required: Boolean(required),
  };
};

export const getDependencies = () => {
  return Object.entries(dependencyState).reduce((acc, [name, value]) => {
    acc[name] = { ...value };
    return acc;
  }, {});
};

export const isSystemReady = () => {
  return Object.values(dependencyState).every(
    (dep) => !dep.required || dep.status === "up",
  );
};

import Employee from "../models/Employee.js";

export async function createEmployee(req, res, next) {
  try {
    const { employeeId, name, phone } = req.body;
    const exists = await Employee.findOne({ employeeId });
    if (exists) return res.status(409).json({ message: "Already exists" });

    const emp = await Employee.create({ employeeId, name, phone });
    res.status(201).json(emp);
  } catch (err) {
    next(err);
  }
}

export async function getEmployees(req, res, next) {
  try {
    const emps = await Employee.find().select("employeeId name descriptors");
    res.json(emps);
  } catch (err) {
    next(err);
  }
}

export async function addDescriptor(req, res, next) {
  try {
    const { employeeId } = req.params;
    const { descriptor } = req.body;

    if (!Array.isArray(descriptor) || descriptor.length !== 128) {
      return res.status(400).json({ message: "Invalid descriptor format" });
    }

    const emp = await Employee.findOne({ employeeId });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    emp.descriptors.push(descriptor);
    await emp.save();

    res.json({ message: "Descriptor saved", total: emp.descriptors.length });
  } catch (err) {
    next(err);
  }
}

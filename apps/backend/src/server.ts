const express = require('express');
const http = require('http');
const cors = require('cors');
const app = express();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
app.use(cors());
app.use(express.json());

app.post('/interpreter-requests', async (req, res) => {
    console.log('Form data received:', req.body);
    const { employeeID, name, email, location, language, date } = req.body;

    try {
        const employee = await prisma.employee.findUnique({
            where: { eid: parseInt(employeeID) },
        });

        if (!employee) {
            return res.status(404).json({ error: 'No employee with that ID' });
        }

        const newRequest = await prisma.InterpreterRequest.create({
            data: {
                name,
                email,
                location,
                language,
                date: new Date(date),
                employee: {
                    connect: { eid: employee.eid },
                },
            },
        });

        res.status(200).json({ message: 'Success', data: newRequest });
        console.log('Done');
    } catch (error) {
        console.error('Error: ', error);
        res.status(404).json({ error: 'Error' });
    }
});

app.listen(3000, () => {
    console.log(`Server is listening on port 3000`);
});

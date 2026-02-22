import { useState } from "react"
import { Box, Button, Input, Stack } from "@chakra-ui/react"
import { useCarsStore } from "./store"

interface FormState {
  make: string
  model: string
  vinNumber: string
  color: string
  price: number
  year: string
}

export const CarForm = () => {
  const createCar = useCarsStore(s => s.createCar)

  const [form, setForm] = useState<FormState>({
    make: "",
    model: "",
    vinNumber: "",
    color: "",
    price: 0,
    year: new Date().toISOString()
  })

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: name === "price" ? Number(value) : value
    }))
  }

  return (
    <Box mb={6}>
      <Stack direction="row">
        <Input name="make" placeholder="Make" onChange={onChange} />
        <Input name="model" placeholder="Model" onChange={onChange} />
        <Input name="vinNumber" placeholder="VIN" onChange={onChange} />
        <Input name="color" placeholder="Color" onChange={onChange} />
        <Input name="price" type="number" placeholder="Price" onChange={onChange} />

        <Button colorScheme="blue" onClick={() => createCar(form)}>
          Add
        </Button>
      </Stack>
    </Box>
  )
}

import { useEffect } from "react"
import { Box, Heading, Spinner, Table } from "@chakra-ui/react"
import { useCarsStore } from "./store"
import { CarForm } from "./CarForm"

export const CarsPage = () => {
  const cars = useCarsStore(s => s.cars)
  const loading = useCarsStore(s => s.loading)
  const fetchCars = useCarsStore(s => s.fetchCars)

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  if (loading) return <Spinner />

  return (
    <Box p={6}>
      <Heading mb={6}>Cars</Heading>

      <CarForm />

      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Make</Table.ColumnHeader>
            <Table.ColumnHeader>Model</Table.ColumnHeader>
            <Table.ColumnHeader>Color</Table.ColumnHeader>
            <Table.ColumnHeader>Price</Table.ColumnHeader>
            <Table.ColumnHeader>Status</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {cars.map(car => (
            <Table.Row key={car.id}>
              <Table.Cell>{car.make}</Table.Cell>
              <Table.Cell>{car.model}</Table.Cell>
              <Table.Cell>{car.color}</Table.Cell>
              <Table.Cell>{car.price}</Table.Cell>
              <Table.Cell>{car.status}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  )
}

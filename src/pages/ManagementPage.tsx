import { 
  Box, Heading, Button, Table, Badge, IconButton, 
  Spinner, Text, Stack, HStack, Input, Grid, Card
} from '@chakra-ui/react';
import { 
  LuPlus, LuPencil, LuWrench, LuSearch, 
  LuArrowUp, LuArrowDown,
  LuCar, LuDollarSign, LuEye
} from "react-icons/lu";
import { useEffect, useState, useMemo } from 'react';

import { useCarStore } from '../store/useCarStore';
import { useCarSaleStore } from '../store/useCarSaleStore';
import { useModificationStore } from '../store/useModificationStore';
import { AddCarModal } from '../components/AddCarModal';
import { EditCarModal } from '../components/EditCarModal';
import { CarDetailModal } from '../components/CarDetailModal';
import type { Car } from '../types/car';

type SortConfig = {
  key: keyof Car | 'makeModel';
  direction: 'asc' | 'desc' | null;
};

export const ManagementPage = () => {
  const { cars, isLoading: carsLoading, fetchCars } = useCarStore();
  const { sales, fetchSales, isLoading: salesLoading } = useCarSaleStore();
  const { schedules, fetchAllSchedules } = useModificationStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [viewingCar, setViewingCar] = useState<Car | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'makeModel', direction: null });

  useEffect(() => {
    const loadDependencies = async () => {
      await Promise.all([fetchSales(), fetchAllSchedules()]);
    };
    loadDependencies();
  }, [fetchSales, fetchAllSchedules]);

  useEffect(() => {
    fetchCars(sales, schedules);
  }, [sales, schedules, fetchCars]);

  const requestSort = (key: SortConfig['key']) => {
    let direction: SortConfig['direction'] = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const processedCars = useMemo(() => {
    let filteredResults = [...cars].filter((car) => {
      const searchString = `${car.make} ${car.model} ${car.vinNumber} ${car.status}`.toLowerCase();
      return searchString.includes(searchQuery.toLowerCase());
    });

    if (sortConfig.direction !== null) {
      filteredResults.sort((a, b) => {
        let aValue: any;
        let bValue: any;
        if (sortConfig.key === 'makeModel') {
          aValue = `${a.make} ${a.model}`.toLowerCase();
          bValue = `${b.make} ${b.model}`.toLowerCase();
        } else {
          aValue = (a as any)[sortConfig.key];
          bValue = (b as any)[sortConfig.key];
        }
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return filteredResults;
  }, [cars, searchQuery, sortConfig]);

  const stats = useMemo(() => ({
    total: cars.length,
    available: cars.filter(c => c.status === 'Available').length,
    workshop: cars.filter(c => c.status === 'UnderModification').length,
  }), [cars]);

  if (carsLoading || salesLoading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minH="100vh">
      <Spinner size="xl" weight="4px" color="blue.600" />
    </Box>
  );

  return (
    <Box p={8} maxW="1400px" mx="auto" bg="gray.50/50" minH="100vh">
      <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" align={{ lg: 'flex-end' }} mb={8} gap={6}>
        <Box>
          <Badge colorPalette="blue" variant="subtle" mb={2} borderRadius="md">Inventory Dashboard</Badge>
          <Heading size="2xl" tracking="tight" color="gray.800">Vehicle Management</Heading>
          <Text color="gray.500">Monitor stock, maintenance, and sales history.</Text>
        </Box>
        
        <HStack gap={3}>
          <Box position="relative" minW="320px">
            <Input 
              placeholder="Search make, model, or VIN..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              pl="10" bg="white" borderRadius="xl"
            />
            <Box position="absolute" left="3" top="50%" transform="translateY(-50%)" color="gray.400">
              <LuSearch size={18} />
            </Box>
          </Box>
          <Button colorPalette="blue" borderRadius="xl" onClick={() => setIsAdding(true)} gap={2} px={6}>
            <LuPlus /> Add Vehicle
          </Button>
        </HStack>
      </Stack>

      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6} mb={10}>
        {[
          { label: 'Total Stock', val: stats.total, icon: LuCar, color: 'blue' },
          { label: 'Ready for Sale', val: stats.available, icon: LuDollarSign, color: 'green' },
          { label: 'In Workshop', val: stats.workshop, icon: LuWrench, color: 'purple' },
        ].map((stat, i) => (
          <Card.Root key={i} variant="elevated" borderRadius="2xl" border="none" boxShadow="sm">
            <Card.Body py={4}>
              <HStack gap={4}>
                <Box p={3} borderRadius="xl" bg={`${stat.color}.50`} color={`${stat.color}.600`}>
                  <stat.icon size={24} />
                </Box>
                <Box>
                  <Text fontSize="sm" color="gray.500" fontWeight="medium">{stat.label}</Text>
                  <Text fontSize="2xl" fontWeight="bold" color="gray.800">{stat.val}</Text>
                </Box>
              </HStack>
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>

      <Box bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.200" boxShadow="sm" overflow="hidden">
        <Table.Root variant="line" size="lg" interactive>
          <Table.Header bg="gray.50/80">
            <Table.Row>
              <Table.ColumnHeader onClick={() => requestSort('makeModel')} cursor="pointer">
                <HStack gap={2}>
                  Vehicle Details 
                  {sortConfig.key === 'makeModel' && (sortConfig.direction === 'asc' ? <LuArrowUp /> : <LuArrowDown />)}
                </HStack>
              </Table.ColumnHeader>
              <Table.ColumnHeader onClick={() => requestSort('year')} cursor="pointer">Year</Table.ColumnHeader>
              <Table.ColumnHeader onClick={() => requestSort('price')} cursor="pointer">Price</Table.ColumnHeader>
              <Table.ColumnHeader>Status</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {processedCars.map((car) => (
              <Table.Row key={car.id} _hover={{ bg: "blue.50/30" }}>
                <Table.Cell>
                  <Box>
                    <Text fontWeight="bold">{car.make} {car.model}</Text>
                    <Text fontSize="xs" color="gray.400" fontFamily="mono">{car.vinNumber}</Text>
                  </Box>
                </Table.Cell>
                <Table.Cell>
                  <Badge variant="subtle">
                    {car.year ? new Date(car.year).getFullYear() : 'N/A'}
                  </Badge>
                </Table.Cell>
                <Table.Cell fontWeight="bold">${car.price.toLocaleString()}</Table.Cell>
                <Table.Cell>
                  <Badge colorPalette={
                    car.status === 'Available' ? 'green' : 
                    car.status === 'Sold' ? 'red' : 'purple'
                  }>
                    {car.status}
                  </Badge>
                </Table.Cell>
                <Table.Cell textAlign="right">
                  <HStack justify="flex-end" gap={2}>
                    <IconButton 
  size="sm" 
  variant="ghost" 
  onClick={(e) => {
    e.stopPropagation();
    setViewingCar(car);
  }} 
  aria-label="View Info"
>
  <LuEye size={18} />
</IconButton>
                    <IconButton 
                      size="sm" 
                      variant="subtle" 
                      onClick={() => setEditingCar(car)} 
                      aria-label="Edit Vehicle"
                    >
                      <LuPencil size={16} />
                    </IconButton>
                  </HStack>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      <CarDetailModal 
        car={viewingCar} 
        open={!!viewingCar} 
        onClose={() => setViewingCar(null)} 
      />

      <AddCarModal 
        open={isAdding} 
        onClose={() => setIsAdding(false)} 
      />

      <EditCarModal 
        car={editingCar} 
        onClose={() => { 
          setEditingCar(null); 
          fetchCars(sales, schedules); 
        }} 
      />
    </Box>
  );
};
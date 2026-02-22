import { useState, useEffect } from 'react';
import { 
  DialogRoot, 
  DialogContent, 
  DialogHeader, 
  DialogBody, 
  DialogFooter, 
  DialogBackdrop, 
  Button, 
  Input, 
  Stack, 
  NativeSelect,
  Portal,
  Grid,
  GridItem
} from "@chakra-ui/react";
import { useCarStore } from '../store/useCarStore';
import { toaster } from "./ui/toaster";
import type { Car, CarStatus } from '../types/car';

interface Props {
  car: Car | null;
  onClose: () => void;
}

export const EditCarModal = ({ car, onClose }: Props) => {
  const { updateCar, updateStatus } = useCarStore();
  const [formData, setFormData] = useState<Car | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync internal form state with the car passed via props
  useEffect(() => {
    if (car) {
      setFormData({ ...car });
    } else {
      setFormData(null);
    }
  }, [car]);

  const handleSubmit = async () => {
    if (!car || !formData) return;
    setIsSubmitting(true);
    
    try {
      await updateCar(car.id, {
        ...formData,
        price: Number(formData.price),
      });

      // 2. Update status separately if it changed
      if (formData.status !== car.status) {
        await updateStatus(car.id, formData.status as CarStatus);
      }

      toaster.create({ title: "Vehicle updated successfully", type: "success" });
      onClose();
    } catch (error) {
      console.error(error);
      toaster.create({ title: "Update failed", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!formData) return null;

  return (
    <DialogRoot 
      open={!!car} 
      onOpenChange={(details) => !details.open && onClose()}
      placement="center"
      size="lg"
    >
      <Portal>
        <DialogBackdrop />
        <DialogContent
          position="fixed"
          top="50%"
          left="50%"
          transform="translate(-50%, -50%)"
          margin="0"
          maxW="2xl"
          w="95%"
        >
          <DialogHeader fontWeight="bold" borderBottomWidth="1px" pb={4}>
            Edit Vehicle: {car?.make} {car?.model}
          </DialogHeader>
          
          <DialogBody py={6}>
            <Stack gap="6">
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4}>
                <GridItem>
                  <Stack gap="1">
                    <label style={{ fontSize: "13px", fontWeight: "600" }}>Make</label>
                    <Input 
                      value={formData.make} 
                      onChange={(e) => setFormData({...formData, make: e.target.value})} 
                      placeholder="e.g. BMW"
                    />
                  </Stack>
                </GridItem>

                <GridItem>
                  <Stack gap="1">
                    <label style={{ fontSize: "13px", fontWeight: "600" }}>Model</label>
                    <Input 
                      value={formData.model} 
                      onChange={(e) => setFormData({...formData, model: e.target.value})} 
                      placeholder="e.g. M4"
                    />
                  </Stack>
                </GridItem>

                <GridItem>
                  <Stack gap="1">
                    <label style={{ fontSize: "13px", fontWeight: "600" }}>Color</label>
                    <Input 
                      value={formData.color} 
                      onChange={(e) => setFormData({...formData, color: e.target.value})} 
                    />
                  </Stack>
                </GridItem>

                <GridItem>
                  <Stack gap="1">
                    <label style={{ fontSize: "13px", fontWeight: "600" }}>Price ($)</label>
                    <Input 
                      type="number" 
                      value={formData.price} 
                      onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} 
                    />
                  </Stack>
                </GridItem>

                <GridItem>
                  <Stack gap="1">
                    <label style={{ fontSize: "13px", fontWeight: "600" }}>VIN Number</label>
                    <Input 
                      fontFamily="mono"
                      value={formData.vinNumber} 
                      onChange={(e) => setFormData({...formData, vinNumber: e.target.value})} 
                    />
                  </Stack>
                </GridItem>
              </Grid>

              <Stack gap="1" borderTopWidth="1px" pt={4}>
                <label style={{ fontSize: "13px", fontWeight: "600" }}>Inventory Status</label>
                <NativeSelect.Root>
                  <NativeSelect.Field 
                    value={formData.status} 
                    onChange={(e) => setFormData({...formData, status: e.target.value as CarStatus})}
                  >
                    <option value="Available">Available</option>
                    <option value="UnderModification">Under Modification</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                  </NativeSelect.Field>
                </NativeSelect.Root>
              </Stack>
            </Stack>
          </DialogBody>

          <DialogFooter borderTopWidth="1px" pt={4}>
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting} mr={3}>
              Cancel
            </Button>
            <Button colorPalette="blue" onClick={handleSubmit} loading={isSubmitting}>
              Update Vehicle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};
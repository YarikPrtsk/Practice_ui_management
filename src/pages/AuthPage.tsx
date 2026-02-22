import { Box, Container, VStack, Heading, Text, Input, Button, Stack, Icon, Flex } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuCar } from "react-icons/lu";
import { useAuthStore } from '../store/useAuthStore';
import { toaster } from '../components/ui/toaster';

export const AuthPage = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await login(email, password);
    
    if (success) {
      toaster.create({ title: "Successfully logged in", type: "success" });
      navigate('/');
    } else {
      toaster.create({ 
        title: "Login failed", 
        description: "Check your credentials (admin/admin)", 
        type: "error" 
      });
    }
  };

  return (
    <Flex minH="100vh" align="center" justify="center" bg="gray.50">
      <Container maxW="md">
        <VStack gap={8} bg="white" p={10} borderRadius="2xl" shadow="xl" border="1px solid" borderColor="gray.100">
          <VStack gap={2}>
            <Flex w={12} h={12} bg="blue.600" color="white" align="center" justify="center" borderRadius="xl">
              <Icon as={LuCar} boxSize={6} />
            </Flex>
            <Heading size="lg">Sign In</Heading>
          </VStack>

          <form style={{ width: '100%' }} onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Input 
                placeholder="Email or Username" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
              />
              <Input 
                type="password" 
                placeholder="Password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button colorPalette="blue" size="lg" type="submit" loading={isLoading} width="full">
                Sign In
              </Button>
            </Stack>
          </form>

          <Text fontSize="sm" color="gray.500">
            Secure Admin Access
          </Text>
        </VStack>
      </Container>
    </Flex>
  );
};
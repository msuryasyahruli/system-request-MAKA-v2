import type { PickupRequest, ShipmentStatus } from "../../types/shipment";

type StatusForm = { shipment_status: ShipmentStatus | "" };
interface ModalUpdateProps {
  onShow: boolean;
  setShow: (show: boolean) => void;
  id: string | null;
  dataDetail?: Partial<PickupRequest>;
  loading: boolean;
  error?: Error | null;
  onRetry?: () => void;
}
import { useUpdatePickupRequest } from "../../hooks/usePickupRequests";
import { useEffect } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { toast } from "../Toast";

function ModalUpdate({
  onShow,
  setShow,
  id,
  dataDetail = {},
  loading,
  error,
  onRetry,
}: ModalUpdateProps) {
  const updateRequest = useUpdatePickupRequest();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StatusForm>({
    defaultValues: { shipment_status: dataDetail.shipment_status ?? "" },
  });

  useEffect(() => {
    if (dataDetail) {
      setValue("shipment_status", dataDetail.shipment_status ?? "");
    }
  }, [dataDetail, setValue]);

  const onSubmit = async (data: StatusForm) => {
    if (!id || !data.shipment_status || updateRequest.isPending) return;
    try {
      await updateRequest.mutateAsync({
        id,
        shipment_status: data.shipment_status,
      });
      setShow(false);
      toast({ message: "Status updated", title: "Success" });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update request.",
        title: "Error",
      });
    }
  };

  return (
    <>
      <Modal show={onShow} onHide={() => setShow(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loading ? (
            <div className="text-center">
              <Spinner animation="border" />
            </div>
          ) : error ? (
            <div role="alert">
              {error.message}{" "}
              <Button size="sm" variant="outline-danger" onClick={onRetry}>
                Retry
              </Button>
            </div>
          ) : (
            <Form>
              <Form.Group controlId="shipmentStatus" className="mb-3">
                <Form.Label>Shipment Status:</Form.Label>
                <Form.Select
                  {...register("shipment_status", {
                    required: "Status is required",
                  })}
                  isInvalid={!!errors.shipment_status}
                >
                  <option>Waiting</option>
                  <option>On process</option>
                  <option>On delivery</option>
                  <option>Has arrived</option>
                  <option>Finished</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.shipment_status?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !!error || updateRequest.isPending || !id}
          >
            Confirm Update
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ModalUpdate;
